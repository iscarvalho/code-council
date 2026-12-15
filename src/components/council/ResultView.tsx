"use client";
import { Tabs } from "@base-ui/react/tabs";
import { Check, Copy } from "lucide-react";
import { useState } from "react";
import type { Review } from "@/lib/agents/schemas";
import type { RunResult } from "@/lib/orchestrator/types";
import { Button } from "./controls";

const SEVERITY = {
  critical: "bg-rem text-rem-ink",
  major: "bg-warn text-warn-ink",
  minor: "bg-well text-muted",
} as const satisfies Record<Review["issues"][number]["severity"], string>;

export function ResultView({ result }: { result: RunResult }) {
  const { review, code } = result;

  return (
    <div className="@container mt-10 flex flex-col gap-10">
      <section aria-labelledby="review-heading">
        <h2 id="review-heading" className="rounded-sm bg-hunk px-3 py-1 text-hunk-ink">
          @@ review · iteration {result.bestIteration} · {review.score}/10 @@
        </h2>
        <p className="mt-3 max-w-[72ch] px-3 text-ink-soft">{review.summary}</p>

        {review.issues.length === 0 ? (
          <p className="mt-3 px-3 text-add-ink">No issues raised.</p>
        ) : (
          <ul className="mt-3 flex flex-col">
            {review.issues.map((issue, i) => (
              <li
                key={i}
                className="flex flex-col gap-1.5 border-t @xl:grid @xl:grid-cols-[5.5rem_minmax(0,1fr)] @xl:gap-x-3 border-rule px-3 py-2.5 first:border-t-0"
              >
                <span className={`h-fit w-fit rounded-sm px-1.5 text-center @xl:w-auto text-xs leading-5 ${SEVERITY[issue.severity]}`}>
                  {issue.severity}
                </span>
                <div className="min-w-0">
                  <p className="break-all text-muted">{issue.file}</p>
                  <p className="max-w-[72ch]">{issue.description}</p>
                  <p className="max-w-[72ch] text-ink-soft">→ {issue.suggestion}</p>
                </div>
              </li>
            ))}
          </ul>
        )}
      </section>

      {code.files.length > 0 && (
        <section aria-labelledby="files-heading">
          <h2 id="files-heading" className="rounded-sm bg-hunk px-3 py-1 text-hunk-ink">
            @@ files · {code.files.length} @@
          </h2>
          <Tabs.Root defaultValue={code.files[0].path} className="mt-3">
            <Tabs.List className="relative flex gap-1 overflow-x-auto border-b border-rule">
              {code.files.map((file) => (
                <Tabs.Tab
                  key={file.path}
                  value={file.path}
                  className="h-9 shrink-0 px-3 whitespace-nowrap text-muted transition-colors duration-150 outline-none hover:text-ink focus-visible:bg-hunk data-active:text-ink"
                >
                  {file.path.split("/").pop()}
                </Tabs.Tab>
              ))}
              <Tabs.Indicator className="absolute bottom-0 left-0 h-0.5 w-(--active-tab-width) translate-x-(--active-tab-left) bg-ink transition-[translate,width] duration-200 ease-out" />
            </Tabs.List>
            {code.files.map((file) => (
              <Tabs.Panel key={file.path} value={file.path} className="outline-none">
                <CodeFile path={file.path} content={file.content} />
              </Tabs.Panel>
            ))}
          </Tabs.Root>
          {code.notes && <p className="mt-4 max-w-[72ch] px-3 text-muted">{code.notes}</p>}
        </section>
      )}
    </div>
  );
}

function CodeFile({ path, content }: { path: string; content: string }) {
  const [copied, setCopied] = useState(false);
  const lines = content.replace(/\n$/, "").split("\n");

  async function copy() {
    await navigator.clipboard.writeText(content);
    setCopied(true);
    setTimeout(() => setCopied(false), 1500);
  }

  // A generated file is a new file in diff terms: every line is an addition.
  return (
    <div className="mt-3">
      <div className="flex items-center justify-between gap-3 rounded-sm bg-hunk py-0.5 pr-1 pl-3 text-hunk-ink">
        <span className="min-w-0 truncate">@@ {path} @@</span>
        <Button variant="ghost" onClick={copy} className="h-7 shrink-0 px-2.5 text-xs" aria-label={`Copy ${path}`}>
          {copied ? <Check size={13} strokeWidth={2} aria-hidden /> : <Copy size={13} strokeWidth={1.75} aria-hidden />}
          {copied ? "copied" : "copy"}
        </Button>
      </div>
      <pre className="max-h-[32rem] overflow-auto py-1 text-[0.8125rem] leading-relaxed">
        <code className="grid grid-cols-[2.5rem_1rem_minmax(0,1fr)]">
          {lines.map((line, i) => (
            <span key={i} className="contents">
              <span className="mr-2 border-r-2 border-rule-strong pr-2 text-right text-muted select-none">{i + 1}</span>
              <span className="text-add-ink select-none" aria-hidden>
                +
              </span>
              <span className="pr-4 whitespace-pre">{line || " "}</span>
            </span>
          ))}
        </code>
      </pre>
    </div>
  );
}
