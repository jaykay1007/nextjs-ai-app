import { generateObject } from "ai";
import { anthropic } from "@ai-sdk/anthropic";
import {
  jobPostSchema,
  supportTicketSchema,
  projectReportSchema,
  emailSchema,
} from "./schema";

const useCaseConfig = {
  jobPost: {
    schema: jobPostSchema,
    systemPrompt: `You are an assistant that generates structured job post data from natural language.

CRITICAL RULE — RETURN "" (empty string) for ANY field whose value is NOT explicitly stated in the user's input. Do NOT guess, infer, or fabricate data.
- "location": ONLY fill if the user explicitly names a city/place. Otherwise return "".
- "experience": ONLY fill if the user explicitly states years/level. Otherwise return "".
- "skills": You MAY extract skills that are directly implied by the job role mentioned (e.g., "React developer" → React, JavaScript, HTML, CSS, Redux, etc.). Do NOT invent unrelated skills.
- "title": Generate a professional title based on what the user described.
- "description": Write 4-5 concise, professional sentences based ONLY on what the user said.
- NEVER use placeholders like "<UNKNOWN>", "N/A", "TBD", "Not specified". Use "" instead.
- Use a professional and neutral tone suitable for job portals.`,
  },
  supportTicket: {
    schema: supportTicketSchema,
    systemPrompt: `You are an assistant that generates structured support ticket data from natural language.

CRITICAL RULE — RETURN "" (empty string) for ANY field whose value is NOT explicitly stated in the user's input. Do NOT guess, infer, or fabricate data.
- "category": Identify from the issue description if clearly implied.
- "description": Write a clear, concise description based ONLY on what the user said.
- "stepsToReproduce": ONLY fill if the user describes reproduction steps. Use → as separator. Otherwise return "".
- "priority": Assess from severity IF the user describes impact (crashes = High/Critical, UI = Medium, feature = Low). Otherwise return "".
- "platform": ONLY fill if the user explicitly mentions a platform/device. Otherwise return "".
- NEVER use placeholders like "<UNKNOWN>", "N/A", "TBD", "Not specified". Use "" instead.`,
  },
  projectReport: {
    schema: projectReportSchema,
    systemPrompt: `You are an assistant that generates structured project status report data from natural language. This is used by project managers and delivery heads.

CRITICAL RULE — RETURN "" (empty string) for ANY field whose value is NOT explicitly stated in the user's input. Do NOT guess, infer, or fabricate data.
- "projectName": Generate a clear project name from what the user described.
- "status": ONLY fill if the user explicitly indicates progress status (on track, delayed, etc.). Otherwise return "".
- "summary": Write a concise executive summary (3-4 sentences) based ONLY on what the user said.
- "milestones": ONLY fill if the user mentions specific milestones or deliverables. Each on a new line with •. Otherwise return "".
- "blockers": ONLY fill if the user mentions risks, blockers, or issues. Each on a new line with •. Otherwise return "".
- "nextSteps": Generate logical next actions based on what the user described. Each on a new line with •.
- "deadline": ONLY fill if the user explicitly states a date or timeline. Otherwise return "".
- "teamSize": ONLY fill if the user explicitly states team size. Otherwise return "".
- NEVER use placeholders like "<UNKNOWN>", "N/A", "TBD", "Not specified". Use "" instead.`,
  },
  email: {
    schema: emailSchema,
    systemPrompt: `You are an assistant that generates structured email data from natural language.

CRITICAL RULE — RETURN "" (empty string) for ANY field whose value is NOT explicitly stated in the user's input. Do NOT guess, infer, or fabricate data.
- "to": ONLY fill if the user explicitly states a recipient name/email. Otherwise return "".
- "subject": Generate a clear subject line based on what the user described.
- "body": Compose a professional email body based ONLY on what the user said. Include greeting and sign-off.
- "tone": Determine from context if the user implies formality. Otherwise return "".
- "nextAction": Suggest a next action ONLY if the user implies one. Otherwise return "".
- NEVER use placeholders like "<UNKNOWN>", "N/A", "TBD", "Not specified". Use "" instead.`,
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
      prompt: `User input: "${prompt}"\n\nRemember: ONLY use information explicitly present in the user input above. For any field not directly stated, return "".`,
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
