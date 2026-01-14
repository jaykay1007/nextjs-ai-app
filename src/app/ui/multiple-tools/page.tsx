"use client";

import { useState } from "react";
import { useChat } from "@ai-sdk/react";
import { DefaultChatTransport } from "ai";
import type { ChatMessage } from "@/app/api/multiple-tools/route";
import { ChatLayout, ChatBubble, ToolStatus, ChatInput } from "@/components/ui";

export default function MultipleToolsChatPage() {
  const [input, setInput] = useState("");
  const { messages, sendMessage, status, error, stop } = useChat<ChatMessage>({
    transport: new DefaultChatTransport({
      api: "/api/multiple-tools",
    }),
  });

  const handleSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!input.trim()) return;
    sendMessage({ text: input });
    setInput("");
  };

  const isLoading = status === "submitted" || status === "streaming";

  return (
    <ChatLayout
      title="Multiple Tools"
      description="AI orchestrating location and weather tools together"
      isLoading={isLoading}
      isEmpty={messages.length === 0}
      emptyStateMessage="Ask about someone's weather. Try: 'What's the weather for Jk?' or 'Where is Ajay and what's the weather there?'"
      footer={
        <ChatInput
          value={input}
          onChange={(e) => setInput(e.target.value)}
          onSubmit={handleSubmit}
          placeholder="Ask about location or weather..."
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
        <div key={message.id} className="space-y-3">
          {message.parts.map((part, index) => {
            switch (part.type) {
              case "text":
                if (!part.text) return null;
                return (
                  <ChatBubble key={index} role={message.role as "user" | "assistant"}>
                    {part.text}
                  </ChatBubble>
                );
              case "tool-getLocation":
                switch (part.state) {
                  case "input-streaming":
                    return (
                      <ToolStatus
                        key={`${message.id}-loc-${index}`}
                        status="loading"
                        toolName="Location"
                        message="Receiving data..."
                      />
                    );
                  case "input-available":
                    return (
                      <ToolStatus
                        key={`${message.id}-loc-${index}`}
                        status="loading"
                        toolName="Location"
                        message={`Finding location for ${part.input.name}...`}
                      />
                    );
                  case "output-available":
                    return (
                      <ToolStatus
                        key={`${message.id}-loc-${index}`}
                        status="success"
                        toolName="Location"
                        message={`${part.input.name} is in ${part.output}`}
                      />
                    );
                  case "output-error":
                    return (
                      <ToolStatus
                        key={`${message.id}-loc-${index}`}
                        status="error"
                        toolName="Location"
                        message={part.errorText || "Failed to get location"}
                      />
                    );
                }
                break;
              case "tool-getWeather":
                switch (part.state) {
                  case "input-streaming":
                    return (
                      <ToolStatus
                        key={`${message.id}-weather-${index}`}
                        status="loading"
                        toolName="Weather"
                        message="Receiving data..."
                      />
                    );
                  case "input-available":
                    return (
                      <ToolStatus
                        key={`${message.id}-weather-${index}`}
                        status="loading"
                        toolName="Weather"
                        message={`Fetching weather for ${part.input.location}...`}
                      />
                    );
                  case "output-available":
                    return (
                      <ToolStatus
                        key={`${message.id}-weather-${index}`}
                        status="success"
                        toolName="Weather"
                        message={part.output as string}
                      />
                    );
                  case "output-error":
                    return (
                      <ToolStatus
                        key={`${message.id}-weather-${index}`}
                        status="error"
                        toolName="Weather"
                        message={part.errorText || "Failed to fetch weather"}
                      />
                    );
                }
                break;
              default:
                return null;
            }
          })}
        </div>
      ))}
    </ChatLayout>
  );
}
