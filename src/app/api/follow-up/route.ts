import { generateObject } from "ai";
import { anthropic } from "@ai-sdk/anthropic";
import { followUpResponseSchema } from "./schema";

export async function POST(req: Request) {
  try {
    const { prompt, previousResponse } = (await req.json()) as {
      prompt: string;
      previousResponse?: string;
    };

    if (!prompt) {
      return Response.json(
        { error: "Prompt is required." },
        { status: 400 },
      );
    }

    const contextBlock = previousResponse
      ? `\n\nPrevious AI response (use as context for the follow-up):\n"""${previousResponse}"""`
      : "";

    const result = await generateObject({
      model: anthropic("claude-haiku-4-5"),
      system: `You are a helpful AI assistant that provides clear, well-structured responses.

After responding, generate 2-4 smart follow-up suggestions that the user might want next.

Guidelines for suggestions:
- Keep each suggestion short (3-6 words).
- Make them actionable and contextually relevant to the response.
- Examples: "Make it shorter", "Add examples", "related context", "Convert to email", "Explain like I'm 5", "Make it more formal", "Add bullet points", "Translate to Spanish", "Add more details".
- Vary the types: transformation, elaboration, format change, tone shift.
- Do NOT repeat the original prompt as a suggestion.`,
      prompt: `User request: "${prompt}"${contextBlock}`,
      schema: followUpResponseSchema,
    });

    return Response.json(result.object);
  } catch (error) {
    console.error("Error generating follow-up response:", error);
    return Response.json(
      { error: "Failed to generate response" },
      { status: 500 },
    );
  }
}
