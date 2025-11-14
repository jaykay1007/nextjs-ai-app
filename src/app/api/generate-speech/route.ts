import {openai} from "@ai-sdk/openai";
import {experimental_generateSpeech as generateSpeech} from "ai";

export async function POST(request:Request) {
    try {
   const {text} = await request.json();
  const {audio} = await generateSpeech({
    model: openai.speech("tts-1"),
    text,
   })
 const fixedAudio = new Uint8Array(audio.uint8Array);
 const blobAudio = new Blob([fixedAudio], {type: audio.mediaType || "audio/mpeg"});
 return new Response(blobAudio, {
    headers: {
        "Content-Type": audio.mediaType || "audio/mpeg",
    },
 });
    } catch (error) {
        console.error("Error transcribing audio:", error);
        return new Response("Failed to transcribe audio", {status: 500});
    }
}