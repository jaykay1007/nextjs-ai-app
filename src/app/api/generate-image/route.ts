import { openai } from "@ai-sdk/openai";
// import {google} from '@ai-sdk/google';
import {experimental_generateImage as generateImage} from "ai";
export async function POST(req: Request) {
    try {
        const {prompt} : {prompt: string} = await req.json();
      const {image} = await generateImage({
            model:openai.imageModel('dall-e-3'),
            // model:google.imageModel('imagen-4.0-generate-001'),
            prompt,
            size:'1024x1024',
            providerOptions:{
                openai:{
                    quality:'hd',
                    style:'vivid',
                }
                // google:{
                //     quality:'hd',
                //     style:'vivid',
                // }
            }
         })
        return Response.json(image.base64);
    } catch (error) {
        console.error('Error:', error);
        return Response.json({error: 'Failed to generate image'}, {status: 500});
    }
}
