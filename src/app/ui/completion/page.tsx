"use client";

import { useState } from "react";

export default function Completion() {
  const [prompt, setPrompt] = useState("");
  const [completion, setCompletion] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(null);
    setPrompt("");
    try {
      const response = await fetch("/api/completion", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ prompt }),
      });
      const data = await response.json();
      if (!response.ok) {
        throw new Error(data.error || "Failed to generate text");
      }
      setCompletion(data.text);
    } catch (error) {
      setError(
        error instanceof Error ? error.message : "An unknown error occurred"
      );
    } finally {
      setLoading(false);
    }
  };
  return (
    <div className="flex flex-col gap-4 max-w-lg mx-auto stretch">
      {loading && <p>Loading...</p>}
      {completion && <p>{completion}</p>}
      {error && <p className="text-red-500">{error}</p>}
      {/* <h1>Completion</h1> */}
      <form
        className="flex gap-2 fixed bottom-0 w-full max-w-lg mx-auto p-4"
        onSubmit={handleSubmit}
      >
        <input
          placeholder="how can i help you?"
          className="border border-gray-300 rounded-md px-2 py-1"
          value={prompt}
          onChange={(e) => setPrompt(e.target.value)}
        />
        <button
          type="submit"
          disabled={loading}
          className="bg-blue-500 text-white px-2 py-1"
        >
          Ask
        </button>
      </form>
    </div>
  );
}
