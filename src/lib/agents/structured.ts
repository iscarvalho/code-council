import "server-only";
import { z } from "zod";
import {
  DEFAULT_MAX_TOKENS,
  type ChatMessage,
  type GenerateParams,
  type GenerateResult,
  type LLMProvider,
} from "@/lib/llm";

export class StructuredOutputError extends Error {
  constructor(message: string, public raw: string) {
    super(message);
    this.name = "StructuredOutputError";
  }
}

/**
 * The reply hit the token limit, so the JSON is cut off. Asking the model to "fix"
 * it with the same limit would just truncate again, so we fail fast instead.
 */
export class TruncatedOutputError extends StructuredOutputError {
  constructor(provider: string, maxTokens: number, raw: string) {
    super(
      `${provider} hit the output token limit (maxTokens=${maxTokens}) ` +
        `before finishing the JSON. Raise maxTokens for this agent or ask for a smaller output.`,
      raw,
    );
    this.name = "TruncatedOutputError";
  }
}

export function withJsonInstructions(base: string, schema: z.ZodType) {
  const jsonSchema = JSON.stringify(z.toJSONSchema(schema), null, 2);
  return `${base}

Respond ONLY with a valid JSON object — no markdown fences, no text before or after.
It must match this JSON Schema:
${jsonSchema}`;
}

function extractJson(text: string): unknown {
  try {
    return JSON.parse(text);
  } catch {
    const start = text.indexOf("{");
    const end = text.lastIndexOf("}");
    if (start === -1 || end <= start) throw new Error("No JSON object found");
    return JSON.parse(text.slice(start, end + 1));
  }
}

type ParseResult<T> = { success: true; data: T } | { success: false; error: string };

function parseWith<T>(text: string, schema: z.ZodType<T>): ParseResult<T> {
  let json: unknown;
  try {
    json = extractJson(text);
  } catch {
    return { success: false, error: "Malformed JSON" };
  }
  const result = schema.safeParse(json);
  return result.success
    ? { success: true, data: result.data }
    : { success: false, error: z.prettifyError(result.error) };
}

export async function generateStructured<T>(
  provider: LLMProvider,
  schema: z.ZodType<T>,
  params: GenerateParams,
  maxAttempts = 2,
): Promise<{ data: T; calls: GenerateResult[] }> {
  const calls: GenerateResult[] = [];
  let messages: ChatMessage[] = [...params.messages];

  for (let attempt = 1; attempt <= maxAttempts; attempt++) {
    const result = await provider.generate({ ...params, messages, json: true });
    calls.push(result);

    const parsed = parseWith(result.text, schema);
    if (parsed.success) return { data: parsed.data, calls };
    if (result.finishReason === "length") {
      throw new TruncatedOutputError(provider.id, params.maxTokens ?? DEFAULT_MAX_TOKENS, result.text);
    }

    messages = [
      ...messages,
      { role: "assistant", content: result.text },
      {
        role: "user",
        content: `Your response is invalid:\n${parsed.error}\nReply ONLY with the corrected JSON.`,
      },
    ];
  }

  throw new StructuredOutputError(
    `${provider.id} failed to return valid JSON after ${maxAttempts} attempts`,
    calls.at(-1)?.text ?? "",
  );
}