import { UIMessage, InferUITools, UIDataTypes, stepCountIs, convertToModelMessages, streamText,  tool } from "ai";
// import {openai} from '@ai-sdk/openai';
// import { anthropic } from '@ai-sdk/anthropic';
import { google } from '@ai-sdk/google';
import {z} from 'zod';

const tools={
    getWeather: tool({
        name: 'getWeather',
        description: 'Get the weather for a specific location',
        inputSchema: z.object({
            location: z.string().describe('The location to get the weather for'),
        }),
        execute: async ({location}) => {
            // const response = await fetch(`https://api.openweathermap.org/data/2.5/weather?q=${location}&appid=${process.env.OPENWEATHERMAP_API_KEY}`);
            // const data = await response.json();
            // return data;
            if(location==='Erode'){
                return 'It is sunny in Erode 80F';
            } else {
                return 'Location not found';
            }
        }
    })
}

export type ChatTools = InferUITools<typeof tools>;
export type ChatMessage = UIMessage<never, UIDataTypes, ChatTools>;

export async function POST(req: Request) {
    try {
const {messages} : {messages: ChatMessage[]} = await req.json();
const result = streamText({
    model:google('gemini-2.5-flash-lite'),
    messages: convertToModelMessages(messages),
    tools,
    stopWhen:stepCountIs(2),
})
return result.toUIMessageStreamResponse();
} catch (error) {
    console.error('Error:', error);
    return Response.json({error: 'Failed to generate text'}, {status: 500});
}   
}