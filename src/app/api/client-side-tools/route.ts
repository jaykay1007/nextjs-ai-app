import {
  UIMessage,
  convertToModelMessages,
  streamText,
  tool,
  stepCountIs,
  experimental_generateImage as generateImage,
  UIDataTypes,
  InferUITools
} from "ai";
import { openai } from "@ai-sdk/openai";
import { anthropic } from "@ai-sdk/anthropic";
// import { google } from "@ai-sdk/google";
import { z } from "zod";
import ImageKit from "imagekit";

const uploadImage = async (image: string) => {
  const imagekit = new ImageKit({
    urlEndpoint: process.env.NEXT_PUBLIC_IMAGEKIT_URL_ENDPOINT as string,
    publicKey: process.env.NEXT_PUBLIC_IMAGEKIT_PUBLIC_KEY as string,
    privateKey: process.env.NEXT_PUBLIC_IMAGEKIT_PRIVATE_KEY as string,
  })
    const response = await  imagekit.upload({
        file: image,
        fileName: "generated_image.jpg",
    })
    return response.url;
}
const tools = {
  generateImage: tool({
    description: "Generate an image from prompt",
    inputSchema: z.object({
      prompt: z.string().describe("The prompt to generate image for"),
    }),
    execute: async ({ prompt }) => {
      const { image } = await generateImage({
        model: openai.imageModel("dall-e-3"),
        prompt,
        size: "1024x1024",
        providerOptions: {
          openai: {
            style: "vivid",
            quality: "hd",
          },
        },
      });
      const imageUrl = await uploadImage(image.base64);
      return  imageUrl;
    },
    toModelOutput: () => {
     return{
        type: "content",
        value: [{
            type:"text",
            text: "generated image in base64 format",
        }]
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
      // model: openai('gpt-4.1-nano'),
      model: openai("gpt-4.1-nano"),
      // model: anthropic('claude-3-5-haiku-20241022'),
      messages: [
        // ---Few-shot-learning---
        // {role:'system',content:'Convert any question into React code examples just code, not any text and explanation'},
        // {role:'user',content:'how to update the state'},
        // {role:'assistant',content:'setIsOpen((prev)=>!prev)'},

        // ----System prompt----
        {
          role: "system",
          content:
            "Youre a friendly teacher who explains concepts using simple analogies and relatable examples. Always relate the topic to real life everyday examples.",
        },
        // {role:'system', content:'You are a helpful assistant designed for stock market analysis dont answer any other topic. Keep responses under 3  sentences and you should only answer for the stock market.'},
        ...convertToModelMessages(messages),
      ],
      tools,
      stopWhen:stepCountIs(2),
    });
    return result.toUIMessageStreamResponse();
  } catch (error) {
    console.error("Error:", error);
    return Response.json({ error: "Failed to generate text" }, { status: 500 });
  }
}
