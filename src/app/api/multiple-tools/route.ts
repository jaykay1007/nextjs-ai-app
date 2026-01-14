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
      const apiKey = process.env.WEATHERAPI_API_KEY;
      if (!apiKey) {
        throw new Error("Missing WEATHERAPI_API_KEY environment variable");
      }

      const url = new URL("https://api.weatherapi.com/v1/current.json");
      url.searchParams.set("key", apiKey);
      url.searchParams.set("q", location);
      url.searchParams.set("aqi", "no");

      const response = await fetch(url.toString());
      const data = await response.json().catch(() => null);

      if (!response.ok) {
        const message = data?.error?.message || "Failed to fetch weather";
        throw new Error(message);
      }

      const city = data?.location?.name ?? location;
      const region = data?.location?.region;
      const country = data?.location?.country;
      const condition = data?.current?.condition?.text;
      const tempC = data?.current?.temp_c;
      const feelsLikeC = data?.current?.feelslike_c;
      const humidity = data?.current?.humidity;

      const place = [city, region, country].filter(Boolean).join(", ");
      return `Current weather in ${place}: ${condition ?? "N/A"}, ${tempC ?? "N/A"}°C (feels like ${feelsLikeC ?? "N/A"}°C), humidity ${humidity ?? "N/A"}%.`;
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
