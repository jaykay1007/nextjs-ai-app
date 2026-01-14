"use client";

import { useState } from "react";
import { useChat } from "@ai-sdk/react";
import { DefaultChatTransport } from "ai";
import type { ChatMessage } from "@/app/api/web-search-tool/route";
import { ChatLayout, ChatBubble, ToolStatus, ChatInput } from "@/components/ui";

export default function WebSearchToolChatPage() {
  const [input, setInput] = useState("");
  const { messages, sendMessage, status, error, stop } = useChat<ChatMessage>({
    transport: new DefaultChatTransport({
      api: "/api/web-search-tool",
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
      title="Web Search"
      description="AI with real-time web search capabilities"
      isLoading={isLoading}
      isEmpty={messages.length === 0}
      emptyStateMessage="Ask any question and I'll search the web for the latest information. Try: 'What are the latest AI news?'"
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
      {messages.map((message) => {
        const sources = message.parts.filter((part) => part.type === "source-url");
        return (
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
                case "tool-web_search":
                  switch (part.state) {
                    case "input-available":
                      return (
                        <ToolStatus
                          key={index}
                          status="loading"
                          toolName="Web Search"
                          message="Searching the web..."
                        />
                      );
                    case "output-available":
                      return (
                        <div key={index} className="space-y-2">
                          <ToolStatus
                            status="success"
                            toolName="Web Search"
                            message="Found results"
                          />
                          {message.role === "assistant" && sources.length > 0 && (
                            <div className="ml-11 p-3 bg-blue-50 dark:bg-blue-900/20 border border-blue-200 dark:border-blue-800 rounded-xl">
                              <p className="text-xs font-medium text-blue-700 dark:text-blue-300 mb-2">
                                Sources ({sources.length})
                              </p>
                              <div className="space-y-1">
                                {sources.map((src, i) => {
                                  if (src.type === "source-url") {
                                    return (
                                      <a
                                        key={i}
                                        href={src.url}
                                        className="block text-sm text-blue-600 dark:text-blue-400 hover:underline truncate"
                                        target="_blank"
                                        rel="noopener noreferrer"
                                      >
                                        {src.title || src.url}
                                      </a>
                                    );
                                  }
                                  return null;
                                })}
                              </div>
                            </div>
                          )}
                        </div>
                      );
                    case "output-error":
                      return (
                        <ToolStatus
                          key={index}
                          status="error"
                          toolName="Web Search"
                          message={part.errorText || "Search failed"}
                        />
                      );
                    default:
                      return null;
                  }
                default:
                  return null;
              }
            })}
          </div>
        );
      })}
    </ChatLayout>
  );
}
