"use client";
import { useState, useRef } from "react";

interface Transcript {
  text: string;
  language?: string;
  durationInSeconds?: number;
  segment?: Array<{ start: number; end: number; text: string }>;
}

export default function TranscribeAudio() {
  const [transcript, setTranscript] = useState<Transcript | null>(null);
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const audioRef = useRef<HTMLInputElement | null>(null);

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!selectedFile) {
      setError("Audio file is required");
      return;
    }
    try {
      setIsLoading(true);
      setError(null);
      const formData = new FormData();
      formData.append("audio", selectedFile);
      const response = await fetch("/api/transcribe-audio", {
        method: "POST",
        body: formData,
      });
      const data = await response.json();
      setTranscript(data);
      setSelectedFile(null);
      if (audioRef.current) {
        audioRef.current.value = "";
      }
    } catch (error) {
      console.error("Error transcribing audio:", error);
      setError("Failed to transcribe audio");
    } finally {
      setIsLoading(false);
    }
  };
  return (
    <div className="flex flex-col py-24 w-full max-w-2xl mx-auto gap-4">
      <h1>Transcribe Audio</h1>
      {error && <p className="text-red-500">{error}</p>}
      {isLoading && <p className="animate-pulse">Transcribing audio...</p>}
      {transcript && !isLoading && (
        <div className="p-4 bg-zinc-100 dark:bg-zinc-800 rounded">
          <p>Language: {transcript.language}</p>
          <p>Duration: {transcript.durationInSeconds} seconds</p>
          <p>Transcript: {transcript.text}</p>
        </div>
      )}
      <form
        onSubmit={handleSubmit}
        className="fixed bottom-0 p-4 bg-zinc-200 w-full max-w-2xl mx-auto flex gap-2"
      >
        <div className="flex items-center justify-between gap-2 w-full">
          {selectedFile && (
            <div>
              <span>Selected:{selectedFile.name}</span>
              <button className="cursor ml-2 border border-amber-300" onClick={() => {
                setSelectedFile(null);
                setTranscript(null);
                setError(null);
              }}>Remove</button>
            </div>
          )}
          <input
            type="file"
            ref={audioRef}
            id="audio-upload"
            accept="audio/*"
            onChange={(e) => {
              const file = e.target.files?.[0];
              if (file) {
                setSelectedFile(file);
                setError(null);
              }
            }}
            className="hidden"
          />
          {!selectedFile&&
          <label
            htmlFor="audio-upload"
            className="flex-1 dark:bg-zinc-800 p-2 border border-zinc-300 rounded cursor-pointer"
          >
          Upload Audio
          </label>}
          <button
            type="submit"
            disabled={!selectedFile || isLoading}
            className="bg-blue-500 text-white px-4 py-2 rounded"
          >
            Transcribe
          </button>
        </div>
      </form>
    </div>
  );
}
