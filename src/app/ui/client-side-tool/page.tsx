"use client";

import { useState } from "react";
import { useChat } from "@ai-sdk/react";
import { DefaultChatTransport } from "ai";
import Image from "next/image";
import type { ChatMessage } from "@/app/api/client-side-tools/route";
import { ChatLayout, ChatBubble, ToolStatus, FileUploadInput } from "@/components/ui";

export default function ClientSideToolPage() {
  const [input, setInput] = useState("");
  const [files, setFiles] = useState<FileList | undefined>(undefined);
  const { messages, sendMessage, status, error, stop } = useChat<ChatMessage>({
    transport: new DefaultChatTransport({
      api: "/api/client-side-tools",
    }),
  });

  const handleSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!input.trim() && (!files || files.length === 0)) return;
    sendMessage({ text: input, files });
    setInput("");
    setFiles(undefined);
  };

  const isLoading = status === "submitted" || status === "streaming";

  return (
    <ChatLayout
      title="Client-Side Image Tool"
      description="AI that generates images on demand using client-side tools"
      isLoading={isLoading}
      isEmpty={messages.length === 0}
      emptyStateMessage="Ask me to generate an image! Try: 'Generate an image of a sunset over mountains'"
      footer={
        <FileUploadInput
          value={input}
          onChange={(e) => setInput(e.target.value)}
          onSubmit={handleSubmit}
          onFileChange={setFiles}
          files={files}
          placeholder="Ask to generate an image..."
          isLoading={isLoading}
          onStop={stop}
          disabled={status !== "ready" && status !== "streaming"}
          accept="image/*"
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
              case "file":
                if (part.mediaType?.startsWith("image/")) {
                  return (
                    <div
                      key={`${message.id}-${index}`}
                      className={`flex ${message.role === "user" ? "justify-end" : "justify-start"}`}
                    >
                      <div className="max-w-[80%] rounded-2xl overflow-hidden shadow-sm border border-zinc-200 dark:border-zinc-700">
                        <Image
                          src={part.url}
                          alt={part?.filename || "attachment-image"}
                          width={400}
                          height={400}
                          className="w-full h-auto object-cover"
                        />
                      </div>
                    </div>
                  );
                }
                return null;
              case "tool-generateImage":
                switch (part.state) {
                  case "input-available":
                    return (
                      <ToolStatus
                        key={index}
                        status="loading"
                        toolName="Image Generation"
                        message={`Generating: ${part.input.prompt}`}
                      />
                    );
                  case "output-available":
                    return (
                      <div key={index} className="space-y-3">
                        <ToolStatus
                          status="success"
                          toolName="Image Generation"
                          message="Image created successfully"
                        />
                        {part.output && (
                          <div className="flex justify-start">
                            <div className="max-w-md rounded-2xl overflow-hidden shadow-lg border border-zinc-200 dark:border-zinc-700">
                              <Image
                                src={`data:image/png;base64,${part.output}`}
                                alt={part.input.prompt}
                                width={512}
                                height={512}
                                className="w-full h-auto"
                              />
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
                        toolName="Image Generation"
                        message={part.errorText || "Failed to generate image"}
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
      ))}
    </ChatLayout>
  );
}
