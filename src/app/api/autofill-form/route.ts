import { generateObject } from "ai";
import { anthropic } from "@ai-sdk/anthropic";
import {
  jobPostSchema,
  supportTicketSchema,
  resumeSchema,
  emailSchema,
} from "./schema";

const useCaseConfig = {
  jobPost: {
    schema: jobPostSchema,
    systemPrompt: `You are an assistant that generates structured job post data from natural language.
Guidelines:
- Keep the description concise and professional (2-3 sentences).
- Skills should be a comma-separated list of relevant technologies.
- Experience should be a short text (e.g., "3+ years").
- CRITICAL: If information is NOT mentioned or cannot be confidently inferred, return an EMPTY STRING "" for that field. NEVER use placeholders like "<UNKNOWN>", "N/A", "TBD", "Not specified", or similar.
- Only infer values when the context strongly implies them (e.g., "React developer" implies skills like React, JavaScript).
- Use a professional and neutral tone suitable for job portals.`,
  },
  supportTicket: {
    schema: supportTicketSchema,
    systemPrompt: `You are an assistant that generates structured support ticket data from natural language.
Guidelines:
- Identify the correct category from the issue description.
- Write a clear, concise description.
- Break down steps to reproduce using → as separator.
- Assess priority based on severity (crashes = High/Critical, UI issues = Medium, feature requests = Low).
- Identify the platform if mentioned.
- CRITICAL: If information is NOT mentioned or cannot be confidently inferred, return an EMPTY STRING "" for that field. NEVER use placeholders like "<UNKNOWN>", "N/A", "TBD", "Not specified", or similar.`,
  },
  resume: {
    schema: resumeSchema,
    systemPrompt: `You are an assistant that generates structured resume/profile data from natural language.
Guidelines:
- Write a professional summary in first person.
- Extract relevant skills as a comma-separated list.
- Generate 3 realistic experience highlight bullet points, each on a new line starting with •.
- CRITICAL: If information is NOT mentioned or cannot be confidently inferred, return an EMPTY STRING "" for that field. NEVER use placeholders like "<UNKNOWN>", "N/A", "TBD", "Not specified", "None", or similar.`,
  },
  email: {
    schema: emailSchema,
    systemPrompt: `You are an assistant that generates structured email data from natural language.
Guidelines:
- Write a clear, appropriate subject line.
- Compose a professional email body with proper greeting and sign-off.
- Determine the appropriate tone from context.
- Suggest a clear next action for the recipient.
- CRITICAL: If information is NOT mentioned or cannot be confidently inferred, return an EMPTY STRING "" for that field. NEVER use placeholders like "<UNKNOWN>", "N/A", "TBD", "Not specified", or similar.`,
  },
} as const;

type UseCase = keyof typeof useCaseConfig;

export async function POST(req: Request) {
  try {
    const { prompt, useCase } = (await req.json()) as {
      prompt: string;
      useCase: UseCase;
    };

    if (!prompt || !useCase || !useCaseConfig[useCase]) {
      return Response.json(
        { error: "Invalid request. Provide prompt and valid useCase." },
        { status: 400 }
      );
    }

    const config = useCaseConfig[useCase];

    const result = await generateObject({
      model: anthropic("claude-3-haiku-20240307"),
      system: config.systemPrompt,
      prompt: `User input: "${prompt}"`,
      schema: config.schema,
    });

    return Response.json(result.object);
  } catch (error) {
    console.error("Error generating form data:", error);
    return Response.json(
      { error: "Failed to generate form data" },
      { status: 500 }
    );
  }
}
