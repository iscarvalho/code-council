import { z } from "zod";

export const PlanSchema = z.object({
  summary: z.string().describe("One-paragraph overview of the solution"),
  files: z.array(
    z.object({
      path: z.string().describe("e.g. src/components/Button.tsx"),
      purpose: z.string(),
    }),
  ),
  components: z.array(
    z.object({
      name: z.string(),
      props: z.array(
        z.object({ name: z.string(), type: z.string(), required: z.boolean() }),
      ),
      state: z.array(z.string()).describe("Internal state the component manages"),
    }),
  ),
  testCases: z.array(z.string()),
});

export const CodeSchema = z.object({
  files: z.array(
    z.object({
      path: z.string(),
      language: z.string().describe("e.g. tsx, ts, css"),
      content: z.string().describe("Full file content"),
    }),
  ),
  notes: z.string().describe("Decisions or trade-offs worth mentioning"),
});

export const ReviewSchema = z.object({
  approved: z.boolean().describe("true only if there are no critical or major issues"),
  score: z.number().min(0).max(10),
  issues: z.array(
    z.object({
      severity: z.enum(["critical", "major", "minor"]),
      file: z.string(),
      description: z.string(),
      suggestion: z.string(),
    }),
  ),
  summary: z.string(),
});

export type Plan = z.infer<typeof PlanSchema>;
export type Code = z.infer<typeof CodeSchema>;
export type Review = z.infer<typeof ReviewSchema>;