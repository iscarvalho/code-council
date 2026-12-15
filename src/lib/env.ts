import "server-only";
import { z } from "zod";
import { PROVIDER_IDS, type ProviderId } from "@/lib/llm/types";

// Empty values (`FOO=` in .env.local) count as unset.
const optional = z.preprocess(
  (v) => (typeof v === "string" && v.trim() === "" ? undefined : v),
  z.string().trim().optional(),
);

const schema = z.object({
  ANTHROPIC_API_KEY: optional,
  ANTHROPIC_MODEL: optional,
  OPENAI_API_KEY: optional,
  OPENAI_MODEL: optional,
  DEEPSEEK_API_KEY: optional,
  DEEPSEEK_MODEL: optional,
  /** Shared secret that /api/run requires as `Authorization: Bearer <token>`. */
  RUN_ACCESS_TOKEN: optional,
});

export const env = schema.parse(process.env);

const PROVIDER_VARS = {
  anthropic: { apiKey: "ANTHROPIC_API_KEY", model: "ANTHROPIC_MODEL" },
  openai: { apiKey: "OPENAI_API_KEY", model: "OPENAI_MODEL" },
  deepseek: { apiKey: "DEEPSEEK_API_KEY", model: "DEEPSEEK_MODEL" },
} as const satisfies Record<ProviderId, { apiKey: keyof typeof env; model: keyof typeof env }>;

export class ProviderNotConfiguredError extends Error {
  constructor(public provider: ProviderId, public missing: string[]) {
    super(
      `Provider "${provider}" is not configured: set ${missing.join(" and ")} in .env.local ` +
        `(or pick another provider for this agent).`,
    );
    this.name = "ProviderNotConfiguredError";
  }
}

/** Returns the key and model for a provider, or throws naming the missing variables. */
export function getProviderEnv(id: ProviderId): { apiKey: string; model: string } {
  const vars = PROVIDER_VARS[id];
  const apiKey = env[vars.apiKey];
  const model = env[vars.model];
  if (!apiKey || !model) {
    const missing: string[] = [];
    if (!apiKey) missing.push(vars.apiKey);
    if (!model) missing.push(vars.model);
    throw new ProviderNotConfiguredError(id, missing);
  }
  return { apiKey, model };
}

/** Providers whose key and model are both set, in the order of `PROVIDER_IDS`. */
export function configuredProviders(): ProviderId[] {
  return PROVIDER_IDS.filter((id) => {
    const vars = PROVIDER_VARS[id];
    return Boolean(env[vars.apiKey] && env[vars.model]);
  });
}
