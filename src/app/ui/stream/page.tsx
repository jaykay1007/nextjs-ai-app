"use client";

import { useCompletion } from "@ai-sdk/react";
import { ChatLayout, ChatBubble, ChatInput } from "@/components/ui";

export default function Stream() {
  const {
    input,
    setInput,
    completion,
    handleSubmit,
    isLoading,
    error,
    stop,
  } = useCompletion({ api: "/api/stream" });

  return (
    <ChatLayout
      title="Streaming Completion"
      description="Watch AI generate text in real-time, token by token"
      isLoading={isLoading}
      isEmpty={!completion && !isLoading}
      emptyStateMessage="Enter a prompt to see streaming text generation in action. Try: 'Write a short poem about coding'"
      footer={
        <ChatInput
          value={input}
          onChange={(e) => setInput(e.target.value)}
          onSubmit={handleSubmit}
          placeholder="Enter a prompt..."
          isLoading={isLoading}
          onStop={stop}
          submitLabel="Generate"
        />
      }
    >
      {error && (
        <div className="p-4 bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-xl text-red-700 dark:text-red-300 text-sm">
          {error.message}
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