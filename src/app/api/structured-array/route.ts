import { streamObject } from "ai";
import { google } from "@ai-sdk/google";
import { pokemonSchema } from "./schema";
export async function POST(req: Request) {
    try {   
        const {pokemon} = await req.json();
        const result = streamObject({
            model: google('gemini-2.5-flash-lite'),
            output:'array',
            prompt: `Generate a list of 5  ${pokemon} type pokemon`,
            schema: pokemonSchema,
            
        });
        return result.toTextStreamResponse();
    } catch (error) {
        console.error('Error Stream Object recipe:', error);
        return Response.json({error: 'Failed to generate recipe'}, {status: 500});
    }
}