import { streamObject } from "ai";
// import { google } from "@ai-sdk/google";
import { anthropic } from "@ai-sdk/anthropic";
import { recipeSchema } from "./schema";
export async function POST(req: Request) {
    try {   
        const {dish} = await req.json();
        const result = streamObject({
            // model: google('gemini-2.5-flash-lite'),
            model: anthropic('claude-haiku-4-5'),
            prompt: `Generate a recipe for ${dish}`,
            schema: recipeSchema,
        });
        return result.toTextStreamResponse();
    } catch (error) {
        console.error('Error Stream Object recipe:', error);
        return Response.json({error: 'Failed to generate recipe'}, {status: 500});
    }
}