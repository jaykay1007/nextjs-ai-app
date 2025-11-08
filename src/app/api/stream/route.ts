import {streamText} from 'ai';
// import {openai} from '@ai-sdk/openai';
// import { anthropic } from '@ai-sdk/anthropic';
import { google } from '@ai-sdk/google';
export async function POST(req: Request) {
    try {
    const {prompt} = await req.json();
    const result = streamText({
        // model: openai("gpt-4.1-nano"), 
        // model: anthropic('claude-3-5-haiku-20241022'),
        model: google('gemini-2.0-flash-lite'),
        prompt,
    });
    result.usage.then((usage)=>{
        console.log({inputTokens: usage.inputTokens, outputTokens: usage.outputTokens, totalTokens: usage.totalTokens});
    })
    return result.toUIMessageStreamResponse();
    } catch (error) {
        console.error('Error Stream Text:', error);
        return Response.json({error: 'Failed to generate text'}, {status: 500});
    }
}