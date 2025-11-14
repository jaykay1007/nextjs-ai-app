"use client";
import { useState } from "react";
import { useChat } from "@ai-sdk/react";
import { DefaultChatTransport } from "ai";
import type { ChatMessage } from "@/app/api/multiple-tools/route";
export default function MultipleToolsChatPage() {
  const [input, setInput] = useState("");
  const { messages, sendMessage, status, error, stop } = useChat<ChatMessage>({
    transport: new DefaultChatTransport({
      api: "/api/multiple-tools",
    }),
  });
  const handleSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    sendMessage({ text: input });
    setInput("");
  };
  return (
    <div className="flex flex-col w-full py-24 max-w-lg mx-auto stretch">
      {error && <div className="text-red-500">{error.message}</div>}
      <div className="flex flex-col gap-4">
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
                  case "tool-getLocation": 
                  switch (part.state){
                    case "input-streaming":
                      return (
                        <div key={`${message.id}-getLocation-${index}`} className={`bg-zinc-800/50 border border-zinc-700 p-2 rounded-md ${message.role === "user" ? "whitespace-pre-wrap text-right" : "whitespace-pre-wrap text-left"}`}>
                          <span className="animate-ping text-zinc-500">
                            Receiving location data...
                          </span>
                          <pre className="text-zinc-300 mt-1">
                            {JSON.stringify(part.input, null, 2)}
                          </pre>
                        </div>
                      )
                    case "input-available":
                      return (
                        <div key={`${message.id}-getLocation-${index}`} className={`bg-zinc-800/50 border border-zinc-700 p-2 rounded-md ${message.role === "user" ? "whitespace-pre-wrap text-right" : "whitespace-pre-wrap text-left"}`}>
                          <span className="animate-ping text-zinc-500">
                            Getting location data for {part.input.name}...
                          </span>
                        </div>
                      )
                    case "output-available":
                      return (
                        <div key={`${message.id}-getLocation-${index}`} className={`bg-zinc-800/50 border border-zinc-700 p-2 rounded-md ${message.role === "user" ? "whitespace-pre-wrap text-right" : "whitespace-pre-wrap text-left"}`}>
                          <span className="animate-ping text-zinc-500">
                            Location data for {part.input.name}:
                          </span>
                          <pre className="text-zinc-300 mt-1">
                            {JSON.stringify(part.output, null, 2)}
                          </pre>
                        </div>
                      )
                    case "output-error":
                      return (
                        <div key={`${message.id}-getLocation-${index}`} className={`bg-zinc-800/50 border border-zinc-700 p-2 rounded-md ${message.role === "user" ? "whitespace-pre-wrap text-right" : "whitespace-pre-wrap text-left"}`}>
                          <span className="animate-ping text-zinc-500">
                            Error getting location data for {part.errorText}:
                          </span>
                        </div>
                      )

                  }
                case "tool-getWeather":
                  switch (part.state) {
                    case "input-streaming":
                      return (
                        <div
                          key={index}
                          className={
                            message.role === "user"
                              ? "whitespace-pre-wrap text-right"
                              : "whitespace-pre-wrap text-left"
                          }
                        >
                          <span className="animate-ping">
                            Receiving weather data...
                          </span>
                          <pre className="text-zinc-300 mt-1">
                            {JSON.stringify(part.input, null, 2)}
                          </pre>
                        </div>
                      );
                    case "input-available":
                      return (
                        <div
                          key={`${message.id}GETWEATHER-${index}`}
                          className={
                            message.role === "user"
                              ? "whitespace-pre-wrap text-right"
                              : "whitespace-pre-wrap text-left"
                          }
                        >
                          <span className="animate-ping">
                            Getting weather data for {part.input.location}
                          </span>
                        </div>
                      );
                    case "output-available":
                      return (
                        <div
                          key={`${message.id}GETWEATHER-${index}`}
                          className={
                            message.role === "user"
                              ? "whitespace-pre-wrap text-right"
                              : "whitespace-pre-wrap text-left"
                          }
                        >
                          <span className="animate-ping text-zinc-500`">Weather</span>
                          {part.output}
                        </div>
                      );
                    case "output-error":
                      return (
                        <div
                          key={`${message.id}GETWEATHER-${index}`}
                          className={
                            message.role === "user"
                              ? "whitespace-pre-wrap text-right"
                              : "whitespace-pre-wrap text-left"
                          }
                        >
                          <span className="animate-ping text-red-500">
                            Error {part.errorText}
                          </span>
                        </div>
                      );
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
      </form>
    </div>
  );
}
