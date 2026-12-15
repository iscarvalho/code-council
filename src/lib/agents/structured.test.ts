import { describe, expect, it } from "vitest";
import { z } from "zod";
import { fakeProvider } from "../../../test/fake-provider";
import {
  StructuredOutputError,
  TruncatedOutputError,
  callsFromError,
  generateStructured,
} from "./structured";

const Schema = z.object({ name: z.string() });
const params = { messages: [{ role: "user" as const, content: "go" }], maxTokens: 100 };

describe("generateStructured", () => {
  it("returns parsed data on a valid first reply", async () => {
    const { provider, requests } = fakeProvider([{ text: '{"name":"Counter"}' }]);

    const result = await generateStructured(provider, Schema, params);

    expect(result.data).toEqual({ name: "Counter" });
    expect(result.calls).toHaveLength(1);
    expect(requests[0].json).toBe(true);
  });

  it("extracts JSON wrapped in extra text", async () => {
    const { provider } = fakeProvider([{ text: 'Sure:\n```json\n{"name":"Counter"}\n```' }]);

    const result = await generateStructured(provider, Schema, params);

    expect(result.data).toEqual({ name: "Counter" });
  });

  it("retries with the validation error when the reply does not match the schema", async () => {
    const { provider, requests } = fakeProvider([
      { text: '{"title":"wrong field"}' },
      { text: '{"name":"Counter"}' },
    ]);

    const result = await generateStructured(provider, Schema, params);

    expect(result.data).toEqual({ name: "Counter" });
    expect(result.calls).toHaveLength(2);
    const retry = requests[1].messages;
    expect(retry.at(-2)).toEqual({ role: "assistant", content: '{"title":"wrong field"}' });
    expect(retry.at(-1)?.content).toContain("Your response is invalid");
  });

  it("gives up after maxAttempts and keeps every call on the error", async () => {
    const { provider } = fakeProvider([{ text: "not json" }, { text: "still not json" }]);

    const error = await generateStructured(provider, Schema, params).catch((e) => e);

    expect(error).toBeInstanceOf(StructuredOutputError);
    expect(error.raw).toBe("still not json");
    expect(callsFromError(error)).toHaveLength(2);
  });

  it("fails fast on a truncated reply instead of retrying", async () => {
    const { provider, requests } = fakeProvider([
      { text: '{"name":"Coun', finishReason: "length" },
      { text: '{"name":"Counter"}' },
    ]);

    const error = await generateStructured(provider, Schema, params).catch((e) => e);

    expect(error).toBeInstanceOf(TruncatedOutputError);
    expect(error.message).toContain("maxTokens=100");
    expect(requests).toHaveLength(1);
    expect(callsFromError(error)).toHaveLength(1);
  });

  it("keeps earlier calls on the error when the provider throws on a retry", async () => {
    const { provider } = fakeProvider([{ text: "not json" }, new Error("network down")]);

    const error = await generateStructured(provider, Schema, params).catch((e) => e);

    expect(error.message).toBe("network down");
    expect(callsFromError(error)).toHaveLength(1);
  });

  it("returns no calls for errors that carry none", () => {
    expect(callsFromError(new Error("boom"))).toEqual([]);
    expect(callsFromError("boom")).toEqual([]);
  });
});
