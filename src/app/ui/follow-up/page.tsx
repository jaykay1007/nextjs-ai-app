"use client";

import { useState, useRef, useEffect } from "react";
import { PageHeader } from "@/components/ui/page-header";
import { UserMessage, AiMessage, AiMessageBubble, AiAvatar } from "@/components/ui/chat-message";
import { LoadingDots } from "@/components/ui/loading-dots";
import { ErrorBanner } from "@/components/ui/error-banner";
import { MarkdownRenderer } from "@/components/ui/markdown-renderer";

interface ConversationTurn {
  id: string;
  userPrompt: string;
  aiResponse: string;
  suggestions: string[];
  isFollowUp: boolean;
}

export default function FollowUpPage() {
  const [prompt, setPrompt] = useState("");
  const [turns, setTurns] = useState<ConversationTurn[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const bottomRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLTextAreaElement>(null);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [turns, isLoading]);

  const lastResponse =
    turns.length > 0 ? turns[turns.length - 1].aiResponse : undefined;

  const handleSend = async (
    text: string,
    isFollowUp: boolean = false,
  ) => {
    if (!text.trim()) return;
    setIsLoading(true);
    setError(null);
    if (!isFollowUp) setPrompt("");

    try {
      const response = await fetch("/api/follow-up", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          prompt: text,
          previousResponse: isFollowUp ? lastResponse : undefined,
        }),
      });

      if (!response.ok) throw new Error("Failed to generate response");

      const data = await response.json();

      setTurns((prev) => [
        ...prev,
        {
          id: crypto.randomUUID(),
          userPrompt: text,
          aiResponse: data.response,
          suggestions: data.suggestions || [],
          isFollowUp,
        },
      ]);
    } catch (err) {
      setError(err instanceof Error ? err.message : "An error occurred");
    } finally {
      setIsLoading(false);
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    handleSend(prompt);
  };

  const handleSuggestionClick = (suggestion: string) => {
    handleSend(suggestion, true);
  };

  const handleReset = () => {
    setTurns([]);
    setPrompt("");
    setError(null);
    inputRef.current?.focus();
  };

  const isLastTurn = (index: number) => index === turns.length - 1;

  return (
    <div className="flex flex-col h-screen bg-zinc-50 dark:bg-zinc-950">
      <PageHeader
        title="Follow-up Suggestions"
        subtitle="AI responds with smart next-step suggestions"
        action={
          turns.length > 0 ? (
            <button
              type="button"
              onClick={handleReset}
              className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-zinc-500 dark:text-zinc-400 bg-zinc-100 dark:bg-zinc-800 rounded-lg hover:bg-zinc-200 dark:hover:bg-zinc-700 transition-colors"
            >
              <svg
                className="w-3.5 h-3.5"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15"
                />
              </svg>
              New Chat
            </button>
          ) : undefined
        }
      />

      {/* Messages */}
      <main className="flex-1 overflow-y-auto">
        <div className="max-w-3xl mx-auto px-4 py-6">
          {turns.length === 0 && !isLoading ? (
            <div className="flex flex-col items-center justify-center h-[60vh] text-center">
              <div className="w-16 h-16 mb-4 rounded-full bg-linear-to-br from-cyan-500 to-blue-600 flex items-center justify-center">
                <svg
                  className="w-8 h-8 text-white"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={1.5}
                    d="M9.813 15.904L9 18.75l-.813-2.846a4.5 4.5 0 00-3.09-3.09L2.25 12l2.846-.813a4.5 4.5 0 003.09-3.09L9 5.25l.813 2.846a4.5 4.5 0 003.09 3.09L15.75 12l-2.846.813a4.5 4.5 0 00-3.09 3.09z"
                  />
                </svg>
              </div>
              <h2 className="text-lg font-semibold text-zinc-900 dark:text-white mb-2">
                Ask me anything
              </h2>
              <p className="text-zinc-500 dark:text-zinc-400 max-w-sm mb-6">
                I&apos;ll respond and suggest smart follow-ups you can click to
                continue the conversation.
              </p>
              <div className="flex flex-wrap justify-center gap-2">
                {[
                  "Explain microservices architecture",
                  "Write a product launch email",
                  "Summarize the benefits of TypeScript",
                ].map((example) => (
                  <button
                    key={example}
                    type="button"
                    onClick={() => handleSend(example)}
                    className="px-4 py-2 text-sm text-zinc-600 dark:text-zinc-300 bg-white dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-700 rounded-xl hover:border-cyan-300 dark:hover:border-cyan-600 hover:bg-cyan-50 dark:hover:bg-cyan-900/10 transition-all"
                  >
                    {example}
                  </button>
                ))}
              </div>
            </div>
          ) : (
            <div className="space-y-6">
              {turns.map((turn, index) => (
                <div key={turn.id} className="space-y-4">
                  <UserMessage
                    text={turn.userPrompt}
                    badge={
                      turn.isFollowUp ? (
                        <p className="text-xs text-cyan-600 dark:text-cyan-400 mt-1 text-right">
                          Follow-up
                        </p>
                      ) : undefined
                    }
                  />

                  <AiMessage>
                    <AiMessageBubble>
                      <MarkdownRenderer content={turn.aiResponse} />
                    </AiMessageBubble>

                    {/* Follow-up Suggestion Buttons */}
                    {isLastTurn(index) &&
                      !isLoading &&
                      turn.suggestions.length > 0 && (
                        <div className="space-y-2">
                          <p className="text-xs font-medium text-zinc-400 dark:text-zinc-500 uppercase tracking-wider">
                            Want to
                          </p>
                          <div className="flex flex-wrap gap-2">
                            {turn.suggestions.map((suggestion) => (
                              <button
                                key={suggestion}
                                type="button"
                                onClick={() =>
                                  handleSuggestionClick(suggestion)
                                }
                                className="group flex items-center gap-1.5 px-3.5 py-2 text-sm font-medium text-cyan-700 dark:text-cyan-300 bg-cyan-50 dark:bg-cyan-900/20 border border-cyan-200 dark:border-cyan-800 rounded-xl hover:bg-cyan-100 dark:hover:bg-cyan-900/40 hover:border-cyan-300 dark:hover:border-cyan-700 transition-all focus:outline-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-cyan-500"
                              >
                                <svg
                                  className="w-3.5 h-3.5 text-cyan-500 dark:text-cyan-400 group-hover:translate-x-0.5 transition-transform"
                                  fill="none"
                                  stroke="currentColor"
                                  viewBox="0 0 24 24"
                                >
                                  <path
                                    strokeLinecap="round"
                                    strokeLinejoin="round"
                                    strokeWidth={2}
                                    d="M13 7l5 5m0 0l-5 5m5-5H6"
                                  />
                                </svg>
                                {suggestion}
                              </button>
                            ))}
                          </div>
                        </div>
                      )}
                  </AiMessage>
                </div>
              ))}

              {/* Loading Indicator */}
              {isLoading && (
                <div className="flex items-start gap-3">
                  <AiAvatar />
                  <AiMessageBubble>
                    <LoadingDots />
                  </AiMessageBubble>
                </div>
              )}

              {error && <ErrorBanner message={error} />}

              <div ref={bottomRef} />
            </div>
          )}
        </div>
      </main>

      {/* Input */}
      <footer className="sticky bottom-0 bg-white/80 dark:bg-zinc-900/80 backdrop-blur-sm border-t border-zinc-200 dark:border-zinc-800">
        <div className="max-w-3xl mx-auto px-4 py-4">
          <form onSubmit={handleSubmit} className="flex gap-3">
            <div className="flex-1 relative">
              <textarea
                ref={inputRef}
                value={prompt}
                onChange={(e) => setPrompt(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === "Enter" && !e.shiftKey) {
                    e.preventDefault();
                    handleSubmit(e);
                  }
                }}
                placeholder="Ask anything..."
                disabled={isLoading}
                rows={1}
                className="w-full px-4 py-3 bg-zinc-100 dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-700 rounded-xl text-zinc-900 dark:text-zinc-100 placeholder-zinc-400 dark:placeholder-zinc-500 focus:outline-none focus:ring-2 focus:ring-cyan-500 focus:border-transparent transition-all resize-none disabled:opacity-50 disabled:cursor-not-allowed"
              />
            </div>
            <button
              type="submit"
              disabled={isLoading || !prompt.trim()}
              className="flex items-center justify-center w-12 h-12 bg-linear-to-r from-cyan-500 to-blue-600 text-white rounded-xl transition-all hover:shadow-lg disabled:opacity-50 disabled:cursor-not-allowed focus:outline-none focus:ring-2 focus:ring-cyan-500 focus:ring-offset-2 shrink-0"
              aria-label="Send message"
            >
              {isLoading ? (
                <svg
                  className="w-5 h-5 animate-spin"
                  fill="none"
                  viewBox="0 0 24 24"
                >
                  <circle
                    className="opacity-25"
                    cx="12"
                    cy="12"
                    r="10"
                    stroke="currentColor"
                    strokeWidth="4"
                  />
                  <path
                    className="opacity-75"
                    fill="currentColor"
                    d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
                  />
                </svg>
              ) : (
                <svg
                  className="w-5 h-5"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M12 19l9 2-9-18-9 18 9-2zm0 0v-8"
                  />
                </svg>
              )}
            </button>
          </form>
          {turns.length > 0 && (
            <p className="text-xs text-zinc-400 dark:text-zinc-500 mt-2 text-center">
              {turns.length} turn{turns.length !== 1 ? "s" : ""} in this
              conversation
            </p>
          )}
        </div>
      </footer>
    </div>
  );
}
