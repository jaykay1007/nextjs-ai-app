"use client";
import { useState, useRef } from "react";
import { useChat } from "@ai-sdk/react";
import { DefaultChatTransport } from "ai";
import Image from "next/image";
import type {ChatMessage} from '@/app/api/genarate-image-tool/route';
import { Spinner } from "@/components/ui";

export default function GenerateImageTool() {
  const [input, setInput] = useState("");
  const [files, setFiles] = useState<FileList | undefined>(undefined);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const { messages, sendMessage, status, error, stop } = useChat<ChatMessage>({
    transport: new DefaultChatTransport({
      api: "/api/genarate-image-tool",
    }),
  });
  const handleSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    sendMessage({ text: input, files });
    setInput("");
    if(fileInputRef.current) fileInputRef.current.value = "";
    setFiles(undefined);
  };
  return (
    <div className="flex flex-col w-full py-24 max-w-lg mx-auto stretch">
      {error && <div className="text-red-500">{error.message}</div>}
      <div className="flex flex-col gap-4 mb-10">
        {messages.map((message) => (
          <div key={message.id} className="flex flex-col gap-2">
            <div
              className={
                message.role === "user"
                  ? "text-right font-bold"
                  : "text-left font-bold"
              }
            >
              {message.role === "user" ? "You" : "Assistant"}
            </div>
            {message.parts.map((part, index) => {
              switch (part.type) {
                case "text":
                  return (
                    <div
                      key={index}
                      className={
                        message.role === "user"
                          ? "whitespace-pre-wrap text-right"
                          : "whitespace-pre-wrap text-left"
                      }
                    >
                      {part.text}
                    </div>
                  );
                case 'file':
               if(part.mediaType?.startsWith('image/')){
                return (
                  <div
                    key={`${message.id}-${index}`}
                    className={
                      message.role === "user"
                        ? "whitespace-pre-wrap text-right"
                        : "whitespace-pre-wrap text-left"
                    }
                  >
                    <Image
                      src={part.url}
                      alt={part?.filename || 'attachment-image'}
                      width={500}
                      height={500}
                    //   className="max-w-full h-auto"
                    />
                  </div>
                );
               }
               else if(part.mediaType?.startsWith('application/pdf')){
                return (
                 <div
                 key={`${message.id}-${index}`}
                 className={
                   message.role === "user"
                     ? "whitespace-pre-wrap text-right"
                     : "whitespace-pre-wrap text-left"
                 }
               >
                 <iframe
                   src={part.url}
                   width={500}
                   height={600}
                   title={part?.filename || `attachment-${message.id}`}
                 //   className="max-w-full h-auto"
                 />
               </div>
                );
               }
               return null;
               case "tool-generateImage":
                switch (part.state) {
                  case "input-available":
                      return (
                        <div
                          key={index}
                          className="flex items-center gap-2 px-3 py-2 rounded-lg bg-purple-50 dark:bg-purple-900/20 text-purple-600 dark:text-purple-300 text-sm"
                        >
                          <span className="animate-pulse">🎨</span>
                          Generating image for: <em>{part.input.prompt}</em>
                        </div>
                      );
                    case "output-available":
                      return (
                        <div key={index} className="flex flex-col gap-2">
                          <div className="text-sm text-green-600 dark:text-green-400">
                            ✓ Image generated
                          </div>
                          {part.output && (
                            <Image
                              src={`data:image/png;base64,${part.output}`}
                              alt={part.input.prompt}
                              width={512}
                              height={512}
                              className="rounded-lg shadow-md"
                            />
                          )}
                        </div>
                      );
                    case "output-error":
                      return (
                        <div
                          key={index}
                          className="px-3 py-2 rounded-lg bg-red-50 border border-red-200 text-red-600 text-sm"
                        >
                          Error generating image: {part.errorText}
                        </div>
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
      </div>
      {(status === "submitted" || status === "streaming") && (
        <div className="mb-4">
          <div className="flex items-center gap-2">
            <Spinner size="sm" />
            Thinking
          </div>
        </div>
      )}
      <form
        onSubmit={handleSubmit}
        className="fixed bottom-0 w-full max-w-lg  p-4 bg-zinc-100"
      >
        <div className="flex flex-col gap-3">
          <div className="flex items-center gap-2">
            <label htmlFor="file-to-upload" className="flex items-center gap-2 cursor-pointer">
            <svg
              className="w-6 h-6"
              xmlns="http://www.w3.org/2000/svg"
              viewBox="0 0 24 24"
              width="24"
              height="24"
            >
              <path d="M16.5 19.5h-9v-7l7-7 7 7h-9v9z" />
            </svg>
            {files?.length
              ? files?.length + " file(s) selected"
              : "Attach file"}
            <input
              id="file-to-upload"
              type="file"
              className="hidden"
              multiple
              ref={fileInputRef}
              onChange={(e) => {if(e.target.files) setFiles(e.target.files)}}
            />
            </label>
          </div>
          <div className="flex gap-2">
            <input
              className="flex-1 dark:bg-zinc-800 p-2 border border-zinc-300 rounded-md focus:outline-none focus:ring-2 focus:ring-zinc-200"
              placeholder="Ask a question"
              value={input}
              onChange={(e) => setInput(e.target.value)}
            />
            {status === "streaming" && (
              <button
                type="button"
                onClick={stop}
                className="bg-blue-500 text-white px-2 py-1 rounded-md disabled:opacity-50 disabled:cursor-not-allowed hover:bg-blue-600 transition-shadow"
              >
                Stop
              </button>
            )}
            {status !== "streaming" && (
              <button
                type="submit"
                disabled={status !== "ready"}
                className="bg-blue-500 text-white px-2 py-1 rounded-md disabled:opacity-50 disabled:cursor-not-allowed hover:bg-blue-600 transition-shadow"
              >
                Ask
              </button>
            )}
          </div>
        </div>
      </form>
    </div>
  );
}
