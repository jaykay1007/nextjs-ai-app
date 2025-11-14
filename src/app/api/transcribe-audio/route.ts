import {openai} from "@ai-sdk/openai";
import {experimental_transcribe as transcribe} from "ai";

export async function POST(request:Request) {
    try {
    const formData = await request.formData();
    const audioFile = formData.get("audio") as File;
     if(!audioFile) {
        return new Response("Audio file is required", {status: 400});
     }
     const arrayBuffer =  await audioFile.arrayBuffer()
     const uInt8Array = new Uint8Array(arrayBuffer)

     const transcript = await transcribe({
        model: openai.transcription("whisper-1"),
        audio: uInt8Array,
     })
     return Response.json(transcript);
    } catch (error) {
        console.error("Error transcribing audio:", error);
        return new Response("Failed to transcribe audio", {status: 500});
    }
}