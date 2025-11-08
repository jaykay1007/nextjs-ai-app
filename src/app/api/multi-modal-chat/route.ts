import { UIMessage, convertToModelMessages, streamText } from "ai";
// import {openai} from '@ai-sdk/openai';
// import { anthropic } from '@ai-sdk/anthropic';
import { google } from '@ai-sdk/google';
export async function POST(req: Request) {
    try {
const {messages} : {messages: UIMessage[]} = await req.json();
const result = streamText({
    // model:openai('gpt-4.1-nano'),
    model:google('gemini-2.5-flash-image-preview'),
    // model.anthropic('claude-3-5-haiku-20241022'),
    // messages: convertToModelMessages(messages),
    messages: [
                        // ---Few-shot-learning---

        // {role:'system',content:'Convert any question into React code examples just code, not any text and explanation'},
        // {role:'user',content:'how to update the state'},
        // {role:'assistant',content:'setIsOpen((prev)=>!prev)'},

                         // ----System prompt----

        {role:'system',content:'Youre a friendly teacher who explains concepts using simple analogies and relatable examples. Always relate the topic to real life everyday examples.'},
        // {role:'system', content:'You are a helpful assistant designed for stock market analysis dont answer any other topic. Keep responses under 3  sentences and you should only answer for the stock market.'},
        ...convertToModelMessages(messages),
    ],
})
return result.toUIMessageStreamResponse();
} catch (error) {
    console.error('Error:', error);
    return Response.json({error: 'Failed to generate text'}, {status: 500});
}   
}