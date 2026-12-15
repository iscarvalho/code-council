export const PROVIDER_IDS = ["anthropic", "openai", "deepseek"] as const;
export type ProviderId = (typeof PROVIDER_IDS)[number];

export function isProviderId(value: string): value is ProviderId {
  return (PROVIDER_IDS as readonly string[]).includes(value);
}

export const DEFAULT_MAX_TOKENS = 4096;

export interface ChatMessage {
  role: "user" | "assistant";
  content: string;
}

export interface GenerateParams {
  system?: string;
  messages: ChatMessage[];
  maxTokens?: number;
  temperature?: number;
  json?: boolean;
  /** Aborts the in-flight HTTP request to the provider. */
  signal?: AbortSignal;
}

/**
 * Why the model stopped, normalized across providers:
 * - `stop`: finished on its own (or hit a stop sequence)
 * - `length`: cut off by `maxTokens` or the context window, so the text is truncated
 * - `other`: anything else (tool use, refusal, content filter, unknown)
 */
export type FinishReason = "stop" | "length" | "other";

export interface GenerateResult {
  text: string;
  provider: ProviderId;
  model: string;
  finishReason: FinishReason;
  usage: { inputTokens: number; outputTokens: number };
  latencyMs: number;
}

export interface LLMProvider {
  id: ProviderId;
  model: string;
  generate(params: GenerateParams): Promise<GenerateResult>;
}