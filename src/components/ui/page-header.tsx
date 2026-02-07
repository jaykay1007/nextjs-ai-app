import Link from "next/link";
import { type ReactNode } from "react";

interface PageHeaderProps {
  title: string;
  subtitle: string;
  backHref?: string;
  maxWidth?: string;
  action?: ReactNode;
}

export function PageHeader({
  title,
  subtitle,
  backHref = "/",
  maxWidth = "max-w-3xl",
  action,
}: PageHeaderProps) {
  return (
    <header className="sticky top-0 z-10 bg-white/80 dark:bg-zinc-900/80 backdrop-blur-sm border-b border-zinc-200 dark:border-zinc-800">
      <div className={`${maxWidth} mx-auto px-4 py-4`}>
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <Link
              href={backHref}
              className="p-2 -ml-2 rounded-lg hover:bg-zinc-100 dark:hover:bg-zinc-800 transition-colors"
              aria-label="Back to home"
            >
              <svg
                className="w-5 h-5 text-zinc-600 dark:text-zinc-400"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M10 19l-7-7m0 0l7-7m-7 7h18"
                />
              </svg>
            </Link>
            <div>
              <h1 className="text-lg font-semibold text-zinc-900 dark:text-white">
                {title}
              </h1>
              <p className="text-sm text-zinc-500 dark:text-zinc-400">
                {subtitle}
              </p>
            </div>
          </div>
          {action}
        </div>
      </div>
    </header>
  );
}
