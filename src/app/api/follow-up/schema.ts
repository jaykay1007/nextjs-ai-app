import { z } from "zod";

export const followUpResponseSchema = z.object({
  response: z
    .string()
    .describe("The AI's detailed response to the user's prompt"),
  suggestions: z
    .array(z.string())
    .min(2)
    .max(4)
    .describe(
      "2-4 smart follow-up suggestions the user might want next. Each should be a short actionable phrase like 'Make it shorter', 'Add examples', 'Convert to email'",
    ),
});

export type FollowUpResponse = z.infer<typeof followUpResponseSchema>;
