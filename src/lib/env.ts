import "server-only";
import { z } from "zod";

const schema = z.object({
  ANTHROPIC_API_KEY: z.string().min(1),
  OPENAI_API_KEY: z.string().min(1),
  DEEPSEEK_API_KEY: z.string().min(1),
  ANTHROPIC_MODEL: z.string().min(1),
  OPENAI_MODEL: z.string().min(1),
  DEEPSEEK_MODEL: z.string().min(1),
});

export const env = schema.parse(process.env);