"use client";

import { type ReactNode } from "react";

interface UserMessageProps {
  text: string;
  badge?: ReactNode;
}

export function UserMessage({ text, badge }: UserMessageProps) {
  return (
    <div className="flex items-start gap-3 flex-row-reverse">
      <div className="w-8 h-8 rounded-full bg-zinc-900 dark:bg-zinc-100 flex items-center justify-center shrink-0">
        <svg
          className="w-4 h-4 text-white dark:text-zinc-900"
          fill="none"
          stroke="currentColor"
          viewBox="0 0 24 24"
        >
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeWidth={2}
            d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z"
          />
        </svg>
      </div>
      <div className="max-w-[80%]">
        <div className="bg-zinc-900 dark:bg-zinc-100 text-white dark:text-zinc-900 rounded-2xl rounded-tr-md px-4 py-3">
          <p className="text-sm leading-relaxed whitespace-pre-wrap">{text}</p>
        </div>
        {badge}
      </div>
    </div>
  );
}

interface AiMessageProps {
  children: ReactNode;
  avatarGradient?: string;
}

export function AiMessage({
  children,
  avatarGradient = "from-cyan-500 to-blue-600",
}: AiMessageProps) {
  return (
    <div className="flex items-start gap-3">
      <AiAvatar gradient={avatarGradient} />
      <div className="max-w-[80%] space-y-3">{children}</div>
    </div>
  );
}

interface AiAvatarProps {
  gradient?: string;
}

export function AiAvatar({
  gradient = "from-cyan-500 to-blue-600",
}: AiAvatarProps) {
  return (
    <div
      className={`w-8 h-8 rounded-full bg-linear-to-br ${gradient} flex items-center justify-center shrink-0`}
    >
      <svg
        className="w-4 h-4 text-white"
        fill="none"
        stroke="currentColor"
        viewBox="0 0 24 24"
      >
        <path
          strokeLinecap="round"
          strokeLinejoin="round"
          strokeWidth={2}
          d="M9.813 15.904L9 18.75l-.813-2.846a4.5 4.5 0 00-3.09-3.09L2.25 12l2.846-.813a4.5 4.5 0 003.09-3.09L9 5.25l.813 2.846a4.5 4.5 0 003.09 3.09L15.75 12l-2.846.813a4.5 4.5 0 00-3.09 3.09z"
        />
      </svg>
    </div>
  );
}

export function AiMessageBubble({ children }: { children: ReactNode }) {
  return (
    <div className="bg-white dark:bg-zinc-800 text-zinc-900 dark:text-zinc-100 rounded-2xl rounded-tl-md shadow-sm border border-zinc-200 dark:border-zinc-700 px-4 py-3">
      {children}
    </div>
  );
}
