import {generateObject} from "ai";
// import {openai} from "@ai-sdk/openai";
// import {google} from '@ai-sdk/google'
import {anthropic} from '@ai-sdk/anthropic'
export async function POST(req: Request) {
    try {   
        const {text} = await req.json();
        const result = await generateObject({
            // model: openai('gpt-4.1-mini'),
            // model:google('gemini-2.5-pro'),
            model:anthropic('claude-haiku-4-5'),
            output:'enum',
            enum: ['positive', 'negative', 'neutral'],
            prompt: `Classify the sentiment in this text: ${text}`,
        });
        return result.toJsonResponse();
    } catch (error) {
        console.error('Error Stream Object recipe:', error);
        return Response.json({error: 'Failed to generate recipe'}, {status: 500});
    }
}
