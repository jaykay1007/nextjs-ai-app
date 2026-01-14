"use client";

import { useState } from "react";
import { ChatLayout, ChatBubble, ChatInput } from "@/components/ui";

export default function Completion() {
  const [prompt, setPrompt] = useState("");
  const [completion, setCompletion] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!prompt.trim()) return;
    setLoading(true);
    setError(null);
    const currentPrompt = prompt;
    setPrompt("");
    try {
      const response = await fetch("/api/completion", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ prompt: currentPrompt }),
      });
      const data = await response.json();
      if (!response.ok) {
        throw new Error(data.error || "Failed to generate text");
      }
      setCompletion(data.text);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "An unknown error occurred"
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <ChatLayout
      title="Text Completion"
      description="Generate text completions from your prompts"
      isLoading={loading}
      isEmpty={!completion && !loading && !error}
      emptyStateMessage="Enter a prompt to generate a text completion. Try: 'Explain quantum computing in simple terms'"
      footer={
        <ChatInput
          value={prompt}
          onChange={(e) => setPrompt(e.target.value)}
          onSubmit={handleSubmit}
          placeholder="Enter a prompt..."
          isLoading={loading}
          submitLabel="Generate"
        />
      }
    >
      {error && (
        <div className="p-4 bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-xl text-red-700 dark:text-red-300 text-sm">
          {error}
        </div>
      )}
      {completion && (
        <ChatBubble role="assistant">
          {completion}
        </ChatBubble>
      )}
    </ChatLayout>
  );
}
