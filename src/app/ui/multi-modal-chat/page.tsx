"use client";

import { useState } from "react";
import { useChat } from "@ai-sdk/react";
import { DefaultChatTransport } from "ai";
import Image from "next/image";
import { ChatLayout, ChatBubble, FileUploadInput } from "@/components/ui";

export default function MultiModalChatPage() {
  const [input, setInput] = useState("");
  const [files, setFiles] = useState<FileList | undefined>(undefined);
  const { messages, sendMessage, status, error, stop } = useChat({
    transport: new DefaultChatTransport({
      api: "/api/multi-modal-chat",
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
      title="Multi-Modal Chat"
      description="Chat with AI about images and PDFs"
      isLoading={isLoading}
      isEmpty={messages.length === 0}
      emptyStateMessage="Upload an image or PDF and ask questions about it. Try uploading an image and asking 'What's in this image?'"
      footer={
        <FileUploadInput
          value={input}
          onChange={(e) => setInput(e.target.value)}
          onSubmit={handleSubmit}
          onFileChange={setFiles}
          files={files}
          placeholder="Ask about your files..."
          isLoading={isLoading}
          onStop={stop}
          disabled={status !== "ready" && status !== "streaming"}
          accept="image/*,application/pdf"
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
                } else if (part.mediaType?.startsWith("application/pdf")) {
                  return (
                    <div
                      key={`${message.id}-${index}`}
                      className={`flex ${message.role === "user" ? "justify-end" : "justify-start"}`}
                    >
                      <div className="max-w-[80%] rounded-2xl overflow-hidden shadow-sm border border-zinc-200 dark:border-zinc-700 bg-zinc-100 dark:bg-zinc-800 p-3">
                        <div className="flex items-center gap-2 text-sm text-zinc-600 dark:text-zinc-300">
                          <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 21h10a2 2 0 002-2V9.414a1 1 0 00-.293-.707l-5.414-5.414A1 1 0 0012.586 3H7a2 2 0 00-2 2v14a2 2 0 002 2z" />
                          </svg>
                          <span>{part?.filename || "PDF Document"}</span>
                        </div>
                      </div>
                    </div>
                  );
                }
                return null;
              default:
                return null;
            }
          })}
        </div>
      ))}
    </ChatLayout>
  );
}
