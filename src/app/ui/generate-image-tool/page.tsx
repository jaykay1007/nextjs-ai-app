"use client";
import { useState, useRef } from "react";
import { useChat } from "@ai-sdk/react";
import { DefaultChatTransport } from "ai";
import Image from "next/image";
import type {ChatMessage} from '@/app/api/genarate-image-tool/route';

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
          <div className="flex items-center">
            <div role="status">
              <svg
                aria-hidden="true"
                className="w-4 h-4 me-2 text-gray-200 animate-spin dark:text-gray-600 fill-blue-600"
                viewBox="0 0 100 101"
                fill="none"
                xmlns="http://www.w3.org/2000/svg"
              >
                <path
                  d="M100 50.5908C100 78.2051 77.6142 100.591 50 100.591C22.3858 100.591 0 78.2051 0 50.5908C0 22.9766 22.3858 0.59082 50 0.59082C77.6142 0.59082 100 22.9766 100 50.5908ZM9.08144 50.5908C9.08144 73.1895 27.4013 91.5094 50 91.5094C72.5987 91.5094 90.9186 73.1895 90.9186 50.5908C90.9186 27.9921 72.5987 9.67226 50 9.67226C27.4013 9.67226 9.08144 27.9921 9.08144 50.5908Z"
                  fill="currentColor"
                />
                <path
                  d="M93.9676 39.0409C96.393 38.4038 97.8624 35.9116 97.0079 33.5539C95.2932 28.8227 92.871 24.3692 89.8167 20.348C85.8452 15.1192 80.8826 10.7238 75.2124 7.41289C69.5422 4.10194 63.2754 1.94025 56.7698 1.05124C51.7666 0.367541 46.6976 0.446843 41.7345 1.27873C39.2613 1.69328 37.813 4.19778 38.4501 6.62326C39.0873 9.04874 41.5694 10.4717 44.0505 10.1071C47.8511 9.54855 51.7191 9.52689 55.5402 10.0491C60.8642 10.7766 65.9928 12.5457 70.6331 15.2552C75.2735 17.9648 79.3347 21.5619 82.5849 25.841C84.9175 28.9121 86.7997 32.2913 88.1811 35.8758C89.083 38.2158 91.5421 39.6781 93.9676 39.0409Z"
                  fill="currentFill"
                />
              </svg>
              <span className="sr-only">Loading...</span>
            </div>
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
