"use client";
import { useState } from "react";
import { useChat } from "@ai-sdk/react";
import {DefaultChatTransport} from 'ai';
import type {ChatMessage} from '@/app/api/web-search-tool/route';

export default function WebSearchToolChatPage() {
  const [input, setInput] = useState("");
  const { messages, sendMessage, status, error, stop } = useChat<ChatMessage>({ 
    transport: new DefaultChatTransport({
      api: '/api/web-search-tool',
    }),
  });
  const handleSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    sendMessage({ text: input });
    setInput("");
  };
  return (
    <div className="flex flex-col h-screen max-w-lg mx-auto">
      {/* Header */}
      <header className="py-4 px-4 border-b border-zinc-200 dark:border-zinc-700 backdrop-blur sticky top-0 bg-white/60 dark:bg-zinc-900/60">
        <h1 className="text-lg font-semibold">Web Search Chat</h1>
      </header>

      {/* Messages */}
      <main className="flex-1 overflow-y-auto px-4 py-6 space-y-4">
        {error && <div className="text-red-500 text-center">{error.message}</div>}
        {messages.map((message) => (
          <div key={message.id} className={`flex ${message.role === "user" ? "justify-end" : "justify-start"}`}>
            <div className="flex flex-col gap-1 max-w-full">
              {message.parts.map((part, index) => {
                switch (part.type) {
                  case "text":
                    return (
                      <div
                        key={index}
                        className={`max-w-xs sm:max-w-md px-4 py-2 rounded-lg whitespace-pre-wrap break-words shadow ${message.role === "user" ? "bg-blue-500 text-white" : "bg-zinc-200 dark:bg-zinc-800 text-zinc-900 dark:text-zinc-100"}`}
                      >
                        {part.text}
                      </div>
                    );
                  case "tool-web_search":
                    switch (part.state) {
                      case "input-available":
                        return (
                          <div
                            key={index}
                            className="max-w-xs sm:max-w-md px-4 py-2 rounded-lg bg-zinc-100 dark:bg-zinc-700 text-xs text-zinc-600 dark:text-zinc-300"
                          >
                            Searching the web…
                          </div>
                        );
                      case "output-available":
                        return (
                          <div
                            key={index}
                            className="max-w-xs sm:max-w-md px-4 py-2 rounded-lg bg-zinc-100 dark:bg-zinc-700 text-xs text-zinc-600 dark:text-zinc-300"
                          >
                            Web search results ready.
                          </div>
                        );
                      case "output-error":
                        return (
                          <div
                            key={index}
                            className="max-w-xs sm:max-w-md px-4 py-2 rounded-lg bg-red-50 border border-red-200 text-red-600 text-xs"
                          >
                            Error: {part.errorText}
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
          </div>
        ))}
        {(status === "submitted" || status === "streaming") && (
          <div className="flex justify-start">
            <div className="flex items-center gap-2 px-3 py-1 text-sm rounded-lg bg-zinc-100 dark:bg-zinc-800 text-zinc-600 dark:text-zinc-300">
              <span className="animate-spin inline-block h-3 w-3 border-2 border-blue-600 border-t-transparent rounded-full" />
              Thinking…
            </div>
          </div>
        )}
      </main>

      {/* Input */}
      <form
        onSubmit={handleSubmit}
        className="fixed bottom-0 w-full max-w-lg left-1/2 -translate-x-1/2 px-4 py-3 bg-white dark:bg-zinc-900 border-t border-zinc-200 dark:border-zinc-700"
      >
        <div className="flex gap-2">
          <input
            className="flex-1 bg-zinc-100 dark:bg-zinc-800 p-2 border border-zinc-300 dark:border-zinc-600 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-200 dark:focus:ring-blue-600"
            placeholder="Ask me anything…"
            value={input}
            onChange={(e) => setInput(e.target.value)}
          />
          {status === "streaming" && (
            <button
              type="button"
              onClick={stop}
              className="bg-red-500 text-white px-3 py-1 rounded-md hover:bg-red-600 transition"
            >
              Stop
            </button>
          )}
          {status !== "streaming" && (
            <button
              type="submit"
              disabled={status !== "ready" || !input.trim()}
              className="bg-blue-500 text-white px-3 py-1 rounded-md disabled:opacity-50 hover:bg-blue-600 transition"
            >
              Send
            </button>
          )}
        </div>
      </form>
    </div>
  );
}
//         {messages.map((message) => (
//           <div key={message.id} className="flex flex-col gap-2">
//             <div className={message.role === "user" ? "text-right font-bold" : "text-left font-bold"}>{message.role === "user" ? "You" : "Assistant"}</div>
//             {message.parts.map((part, index) => {
//               switch (part.type) {
//                 case "text":
//                   return (
//                     <div key={index} className={message.role === "user" ? "whitespace-pre-wrap text-right" : "whitespace-pre-wrap text-left"}>
//                       {part.text}
//                     </div>
//                   );
//                 case "tool-web_search_preview":
//                   switch (part.state){
//                     case "input-streaming":
//                       return (
//                         <div key={index} className={message.role === "user" ? "whitespace-pre-wrap text-right" : "whitespace-pre-wrap text-left"}>
//                          <span className="animate-ping">Receiving web search data...</span>
//                          <pre className="text-zinc-500">{JSON.stringify(part, null, 2)}</pre>
//                         </div>
//                       );
//                     case "input-available":
//                       return (
//                         <div key={ `${message.id}GETWEATHER-${index}` } className={message.role === "user" ? "whitespace-pre-wrap text-right" : "whitespace-pre-wrap text-left"}>
//                         <span className="animate-ping">Searching the web...</span>
//                         </div>
//                       );
//                     case "output-available":
//                       return (
//                         <div key={ `${message.id}GETWEATHER-${index}` } className={message.role === "user" ? "whitespace-pre-wrap text-right" : "whitespace-pre-wrap text-left"}>
//                          <span className="animate-ping">Web search results:</span>
//                         </div>
//                       );
//                     case "output-error":
//                       return (
//                         <div key={ `${message.id}GETWEATHER-${index}` } className={message.role === "user" ? "whitespace-pre-wrap text-right" : "whitespace-pre-wrap text-left"}>
//                         <span className="animate-ping text-red-500">Error {part.errorText}</span>
//                         </div>
//                       );
                 
//                   }
//                 default:
//                   return null;
//               }
//             })}
//           </div>
//         ))}
//       </div>
//       {(status === "submitted" || status === "streaming") && (
//         <div className="mb-4">
//           <div className="flex items-center">
//             <div role="status">
//               <svg
//                 aria-hidden="true"
//                 className="w-4 h-4 me-2 text-gray-200 animate-spin dark:text-gray-600 fill-blue-600"
//                 viewBox="0 0 100 101"
//                 fill="none"
//                 xmlns="http://www.w3.org/2000/svg"
//               >
//                 <path
//                   d="M100 50.5908C100 78.2051 77.6142 100.591 50 100.591C22.3858 100.591 0 78.2051 0 50.5908C0 22.9766 22.3858 0.59082 50 0.59082C77.6142 0.59082 100 22.9766 100 50.5908ZM9.08144 50.5908C9.08144 73.1895 27.4013 91.5094 50 91.5094C72.5987 91.5094 90.9186 73.1895 90.9186 50.5908C90.9186 27.9921 72.5987 9.67226 50 9.67226C27.4013 9.67226 9.08144 27.9921 9.08144 50.5908Z"
//                   fill="currentColor"
//                 />
//                 <path
//                   d="M93.9676 39.0409C96.393 38.4038 97.8624 35.9116 97.0079 33.5539C95.2932 28.8227 92.871 24.3692 89.8167 20.348C85.8452 15.1192 80.8826 10.7238 75.2124 7.41289C69.5422 4.10194 63.2754 1.94025 56.7698 1.05124C51.7666 0.367541 46.6976 0.446843 41.7345 1.27873C39.2613 1.69328 37.813 4.19778 38.4501 6.62326C39.0873 9.04874 41.5694 10.4717 44.0505 10.1071C47.8511 9.54855 51.7191 9.52689 55.5402 10.0491C60.8642 10.7766 65.9928 12.5457 70.6331 15.2552C75.2735 17.9648 79.3347 21.5619 82.5849 25.841C84.9175 28.9121 86.7997 32.2913 88.1811 35.8758C89.083 38.2158 91.5421 39.6781 93.9676 39.0409Z"
//                   fill="currentFill"
//                 />
//               </svg>
//               <span className="sr-only">Loading...</span>
//             </div>
//             Thinking
//           </div>
//         </div>
//       )}
//       <form
//         onSubmit={handleSubmit}
//         className="fixed bottom-0 w-full max-w-lg  p-4 bg-zinc-100"
//       >
//         <div className="flex gap-2">
//           <input
//             className="flex-1 dark:bg-zinc-800 p-2 border border-zinc-300 rounded-md focus:outline-none focus:ring-2 focus:ring-zinc-200"
//             placeholder="Ask a question"
//             value={input}
//             onChange={(e) => setInput(e.target.value)}
//           />
//           {status === "streaming" && (
//             <button
//               type="button"
//               onClick={stop}
//               className="bg-blue-500 text-white px-2 py-1 rounded-md disabled:opacity-50 disabled:cursor-not-allowed hover:bg-blue-600 transition-shadow"
//             >
//               Stop
//             </button>
//           )}
//           {status !== "streaming" && (
//             <button
//               type="submit"
//               disabled={status !== "ready"}
//               className="bg-blue-500 text-white px-2 py-1 rounded-md disabled:opacity-50 disabled:cursor-not-allowed hover:bg-blue-600 transition-shadow"
//             >
//               Ask
//             </button>
//           )}
//         </div>
//       </form>
//     </div>
//   );
// }
