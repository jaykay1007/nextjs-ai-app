import { UIMessage, UIDataTypes, stepCountIs, convertToModelMessages, streamText, type ToolSet } from "ai";
import { anthropic } from "@ai-sdk/anthropic";

const tools = {
  web_search: anthropic.tools.webSearch_20250305({
    maxUses: 2,
  }),
} as ToolSet;

export type ChatMessage = UIMessage<never, UIDataTypes>;

export async function POST(req: Request) {
  try {
    const { messages }: { messages: ChatMessage[] } = await req.json();
    const result = streamText({
      model: anthropic("claude-sonnet-4-20250514"),
      messages: convertToModelMessages(messages),
      tools,
      stopWhen: stepCountIs(2),
    });
    return result.toUIMessageStreamResponse({ sendSources: true });
  } catch (error) {
    console.error("Error:", error);
    return Response.json({ error: "Failed to generate text" }, { status: 500 });
  }
}