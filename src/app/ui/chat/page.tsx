"use client";

import { useState } from "react";
import { useChat } from "@ai-sdk/react";
import { ChatLayout, ChatBubble, ChatInput } from "@/components/ui";

export default function ChatPage() {
  const [input, setInput] = useState("");
  const { messages, sendMessage, status, error, stop } = useChat();

  const handleSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!input.trim()) return;
    sendMessage({ text: input });
    setInput("");
  };

  const isLoading = status === "submitted" || status === "streaming";

  return (
    <ChatLayout
      title="AI Chat"
      description="Have a conversation with AI using streaming responses"
      isLoading={isLoading}
      isEmpty={messages.length === 0}
      emptyStateMessage="Start a conversation by typing a message below. The AI will respond in real-time."
      footer={
        <ChatInput
          value={input}
          onChange={(e) => setInput(e.target.value)}
          onSubmit={handleSubmit}
          placeholder="Ask anything..."
          isLoading={isLoading}
          onStop={stop}
          disabled={status !== "ready" && status !== "streaming"}
        />
      }
    >
      {error && (
        <div className="p-4 bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-xl text-red-700 dark:text-red-300 text-sm">
          {error.message}
        </div>
      )}
      {messages.map((message) => (
        <div key={message.id}>
          {message.parts.map((part, index) => {
            if (part.type === "text" && part.text) {
              return (
                <ChatBubble key={index} role={message.role as "user" | "assistant"}>
                  {part.text}
                </ChatBubble>
              );
            }
            return null;
          })}
        </div>
      ))}
    </ChatLayout>
  );
}
