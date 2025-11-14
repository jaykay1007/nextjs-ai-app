"use client";

import { useState, useRef, useEffect } from "react";

function GenerateSpeech() {
    const [text, setText] = useState("");
    const [isLoading, setIsLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);
    const [hasAudio, setHasAudio] = useState(false);
    const audioUrlRef = useRef<string | null>(null);
    const audioRef = useRef<HTMLAudioElement | null>(null);
    const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
        e.preventDefault();
        if (!text) {
            setError("Text is required");
            return;
        }
        try {
            setIsLoading(true);
            setError(null);
            setText("");
            if(audioRef.current){
               URL.revokeObjectURL(audioUrlRef.current!);
               audioRef.current.pause();
               audioRef.current.src = "";
               audioRef.current = null;
               audioUrlRef.current = null;
               setHasAudio(false);
            }
            const response = await fetch("/api/generate-speech", {
                method: "POST",
                headers: {
                    "Content-Type": "application/json",
                },
                body: JSON.stringify({ text }),
            });
            const blob = await response.blob();
            audioUrlRef.current = URL.createObjectURL(blob);
            audioRef.current = new Audio(audioUrlRef.current);
            setHasAudio(true);
            audioRef.current.play();
            // audioRef.current.addEventListener("ended", () => {
            //     URL.revokeObjectURL(audioUrlRef.current!);
            //     audioRef.current = null;
            //     audioUrlRef.current = null;
            //     setHasAudio(false);
            // });
            if(!response.ok){
                throw new Error("Failed to generate speech");
            }
        } catch (error) {
            console.error("Error generating speech:", error);
            setHasAudio(false);
            setError(error instanceof Error ? error.message : "Failed to generate speech");
        } finally {
            setIsLoading(false);
        }
    };
    const replayAudio = () => {
        if(audioRef.current){
            audioRef.current.currentTime = 0;
            audioRef.current.play();
        }
    };
    useEffect(() => {
        return () => {
            if(audioRef.current){
                if(audioUrlRef.current){
                    URL.revokeObjectURL(audioUrlRef.current);
                }
                audioRef.current.removeEventListener("ended", () => {
                    URL.revokeObjectURL(audioUrlRef.current!);
                    audioRef.current = null;
                    audioUrlRef.current = null;
                    setHasAudio(false);
                });
            }
        }
    }, []);
  return (
    <div className="flex flex-col py-24 w-full max-w-2xl mx-auto gap-4">
        <h1>Generate Speech</h1>
        {error && <p className="text-red-500">{error}</p>}
        {isLoading && <p className="animate-pulse">Generating speech...</p>}
        {hasAudio && !isLoading && (
            <div className="flex gap-2">
                <button onClick={replayAudio} className="bg-blue-500 text-white px-4 py-2 rounded">Replay</button>
            </div>
        )}
  <form onSubmit={handleSubmit} className="fixed bottom-0 w-fill max-w-2xl bg-zinc-200 dark:bg-zinc-800 p-4 flex gap-2">
    <div className="flex gap-2">
    <input type="text" placeholder="Enter text to generate speech" className="flex-1 dark:bg-zinc-700 dark:text-white p-2" value={text} onChange={(e) => setText(e.target.value)}  />
    </div>
    <button type="submit" disabled={isLoading||!text} className="bg-blue-500 text-white px-4 py-2 rounded">Generate</button>
  </form>
    </div>
  )
}

export default GenerateSpeech