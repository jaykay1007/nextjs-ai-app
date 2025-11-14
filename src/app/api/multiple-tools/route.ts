import {
  UIMessage,
  InferUITools,
  UIDataTypes,
  stepCountIs,
  convertToModelMessages,
  streamText,
  tool,
} from "ai";
import {openai} from '@ai-sdk/openai';
// import { anthropic } from '@ai-sdk/anthropic';
// import { google } from "@ai-sdk/google";
import { z } from "zod";

const tools = {
  getLocation: tool({
    name: "getLocation",
    description: "Get the location of the user",
    inputSchema: z.object({
      name: z.string().describe("The name of the user"),
    }),
    execute: async ({ name }) => {
      if (name === "Jk") {
        return "Erode";
      } else if (name === "Ajay") {
        return "Chennai";
      } else if (name === "Ravi") {
        return "Bangalore";
      } else {
        return "Unknown";
      }
    },
  }),
  getWeather: tool({
    name: "getWeather",
    description: "Get the weather for a specific location",
    inputSchema: z.object({
      location: z.string().describe("The location to get the weather for"),
    }),
    execute: async ({ location }) => {
      // const response = await fetch(`https://api.openweathermap.org/data/2.5/weather?q=${location}&appid=${process.env.OPENWEATHERMAP_API_KEY}`);
      // const data = await response.json();
      // return data;
      if (location === "Erode") {
        return "It is sunny in Erode 80F";
      } else if (location === "Chennai") {
        return "It is rainy in Chennai 70F";
      } else if (location === "Bangalore") {
        return "It is cloudy in Bangalore 60F";
      } else {
        return "Location not found";
      }
    },
  }),
};

export type ChatTools = InferUITools<typeof tools>;
export type ChatMessage = UIMessage<never, UIDataTypes, ChatTools>;

export async function POST(req: Request) {
  try {
    const { messages }: { messages: ChatMessage[] } = await req.json();
    const result = streamText({
      model: openai('gpt-3.5-turbo'),
      messages: convertToModelMessages(messages),
      tools,
      stopWhen: stepCountIs(3),
    });
    return result.toUIMessageStreamResponse();
  } catch (error) {
    console.error("Error:", error);
    return Response.json({ error: "Failed to generate text" }, { status: 500 });
  }
}
