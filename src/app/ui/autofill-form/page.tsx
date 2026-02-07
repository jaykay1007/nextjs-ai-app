"use client";

import { useState, useCallback } from "react";
import Link from "next/link";

type UseCase = "jobPost" | "supportTicket" | "resume" | "email";

interface UseCaseOption {
  id: UseCase;
  label: string;
  icon: string;
  placeholder: string;
  color: string;
  gradient: string;
}

const useCases: UseCaseOption[] = [
  {
    id: "jobPost",
    label: "Job Post",
    icon: "M21 13.255A23.931 23.931 0 0112 15c-3.183 0-6.22-.62-9-1.745M16 6V4a2 2 0 00-2-2h-4a2 2 0 00-2 2v2m4 6h.01M5 20h14a2 2 0 002-2V8a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z",
    placeholder:
      "Need a senior React developer with Next.js experience in Chennai",
    color: "amber",
    gradient: "from-amber-500 to-orange-600",
  },
  {
    id: "supportTicket",
    label: "Support Ticket",
    icon: "M18.364 5.636l-3.536 3.536m0 5.656l3.536 3.536M9.172 9.172L5.636 5.636m3.536 9.192l-3.536 3.536M21 12a9 9 0 11-18 0 9 9 0 0118 0zm-5 0a4 4 0 11-8 0 4 4 0 018 0z",
    placeholder: "App crashes when uploading PDF on mobile",
    color: "rose",
    gradient: "from-rose-500 to-pink-600",
  },
  {
    id: "resume",
    label: "Resume",
    icon: "M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z",
    placeholder:
      "Frontend developer with 5 years React experience and fintech background",
    color: "emerald",
    gradient: "from-emerald-500 to-teal-600",
  },
  {
    id: "email",
    label: "Email",
    icon: "M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z",
    placeholder: "Write a follow-up email after a job interview",
    color: "blue",
    gradient: "from-blue-500 to-indigo-600",
  },
];

const fieldLabels: Record<string, string> = {
  title: "Title",
  description: "Description",
  skills: "Skills",
  experience: "Experience",
  location: "Location",
  category: "Category",
  stepsToReproduce: "Steps to Reproduce",
  priority: "Priority",
  platform: "Platform",
  summary: "Summary",
  experienceHighlights: "Experience Highlights",
  education: "Education",
  certifications: "Certifications",
  subject: "Subject",
  body: "Body",
  tone: "Tone",
  suggestedAction: "Suggested Action",
};

const fieldOrder: Record<UseCase, string[]> = {
  jobPost: ["title", "description", "skills", "experience", "location"],
  supportTicket: [
    "category",
    "description",
    "stepsToReproduce",
    "priority",
    "platform",
  ],
  resume: [
    "summary",
    "skills",
    "experienceHighlights",
    "education",
    "certifications",
  ],
  email: ["subject", "body", "tone", "suggestedAction"],
};

type FormData = Record<string, string>;

export default function AutofillFormPage() {
  const [activeUseCase, setActiveUseCase] = useState<UseCase>("jobPost");
  const [prompt, setPrompt] = useState("");
  const [formData, setFormData] = useState<FormData>({});
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [isAutofilled, setIsAutofilled] = useState(false);
  const [isSubmitted, setIsSubmitted] = useState(false);

  const activeOption = useCases.find((uc) => uc.id === activeUseCase)!;

  const handleUseCaseChange = useCallback((useCase: UseCase) => {
    setActiveUseCase(useCase);
    setFormData({});
    setPrompt("");
    setError(null);
    setIsAutofilled(false);
    setIsSubmitted(false);
  }, []);

  const handleAutofill = async () => {
    if (!prompt.trim()) return;
    setIsLoading(true);
    setError(null);
    setIsSubmitted(false);

    try {
      const response = await fetch("/api/autofill-form", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ prompt, useCase: activeUseCase }),
      });

      if (!response.ok) {
        throw new Error("Failed to generate form data");
      }

      const data = await response.json();
      const placeholders = /^(<unknown>|unknown|n\/a|na|tbd|not specified|not provided|not mentioned|none|unspecified|to be determined|\?)$/i;
      const stringified: FormData = {};
      for (const key of Object.keys(data)) {
        const val = String(data[key]).trim();
        stringified[key] = placeholders.test(val) ? "" : val;
      }
      setFormData(stringified);
      setIsAutofilled(true);
    } catch (err) {
      setError(err instanceof Error ? err.message : "An error occurred");
    } finally {
      setIsLoading(false);
    }
  };

  const handleFieldChange = (field: string, value: string) => {
    setFormData((prev) => ({ ...prev, [field]: value }));
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitted(true);
  };

  const handleReset = () => {
    setFormData({});
    setPrompt("");
    setIsAutofilled(false);
    setIsSubmitted(false);
    setError(null);
  };

  const isTextArea = (field: string) =>
    ["description", "body", "stepsToReproduce", "summary", "experienceHighlights"].includes(field);

  const fields = fieldOrder[activeUseCase];

  return (
    <div className="flex flex-col min-h-screen bg-zinc-50 dark:bg-zinc-950">
      {/* Header */}
      <header className="sticky top-0 z-10 bg-white/80 dark:bg-zinc-900/80 backdrop-blur-sm border-b border-zinc-200 dark:border-zinc-800">
        <div className="max-w-4xl mx-auto px-4 py-4">
          <div className="flex items-center gap-3">
            <Link
              href="/"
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
                AI Form Autofill
              </h1>
              <p className="text-sm text-zinc-500 dark:text-zinc-400">
                Describe what you need in natural language, AI fills the form
              </p>
            </div>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-1 overflow-y-auto pb-8">
        <div className="max-w-4xl mx-auto px-4 py-6 space-y-6">
          {/* Use Case Tabs */}
          <div className="flex gap-2 overflow-x-auto pb-1">
            {useCases.map((uc) => (
              <button
                key={uc.id}
                type="button"
                onClick={() => handleUseCaseChange(uc.id)}
                className={`flex items-center gap-2 px-4 py-2.5 rounded-xl text-sm font-medium whitespace-nowrap transition-all focus:outline-none focus-visible:outline-2 focus-visible:outline-offset-2 ${
                  activeUseCase === uc.id
                    ? `bg-linear-to-r ${uc.gradient} text-white shadow-md`
                    : "bg-white dark:bg-zinc-800 text-zinc-600 dark:text-zinc-400 border border-zinc-200 dark:border-zinc-700 hover:border-zinc-300 dark:hover:border-zinc-600"
                }`}
              >
                <svg
                  className="w-4 h-4"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d={uc.icon}
                  />
                </svg>
                {uc.label}
              </button>
            ))}
          </div>

          {/* AI Prompt Section */}
          <div
            className={`bg-linear-to-br ${activeOption.gradient} rounded-2xl p-px`}
          >
            <div className="bg-white dark:bg-zinc-900 rounded-2xl p-6">
              <div className="flex items-center gap-2 mb-4">
                <div
                  className={`w-8 h-8 rounded-lg bg-linear-to-br ${activeOption.gradient} flex items-center justify-center`}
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
                      d="M13 10V3L4 14h7v7l9-11h-7z"
                    />
                  </svg>
                </div>
                <div>
                  <h2 className="font-semibold text-zinc-900 dark:text-white">
                    Describe in Natural Language
                  </h2>
                  <p className="text-xs text-zinc-500 dark:text-zinc-400">
                    AI will understand and fill the form for you
                  </p>
                </div>
              </div>

              <textarea
                value={prompt}
                onChange={(e) => setPrompt(e.target.value)}
                placeholder={activeOption.placeholder}
                disabled={isLoading}
                rows={3}
                className="w-full px-4 py-3 bg-zinc-50 dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-700 rounded-xl text-zinc-900 dark:text-zinc-100 placeholder-zinc-400 dark:placeholder-zinc-500 focus:outline-none focus:ring-2 focus:ring-amber-500 focus:border-transparent transition-all resize-none disabled:opacity-50 disabled:cursor-not-allowed"
              />

              <div className="flex items-center justify-between mt-4 gap-3">
                <p className="text-xs text-zinc-400 dark:text-zinc-500">
                  Tip: Be as descriptive as possible for better results
                </p>
                <div className="flex items-center gap-2 shrink-0">
                  {isAutofilled && !isLoading && (
                    <button
                      type="button"
                      onClick={handleAutofill}
                      disabled={isLoading || !prompt.trim()}
                      className="flex items-center gap-2 px-4 py-2.5 text-sm font-medium text-zinc-600 dark:text-zinc-400 bg-zinc-100 dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-700 rounded-xl hover:bg-zinc-200 dark:hover:bg-zinc-700 transition-all focus:outline-none focus-visible:outline-2 focus-visible:outline-offset-2 disabled:opacity-50 disabled:cursor-not-allowed"
                    >
                      <svg
                        className="w-4 h-4"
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
                      Regenerate
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={handleAutofill}
                    disabled={isLoading || !prompt.trim()}
                    className={`flex items-center gap-2 px-5 py-2.5 bg-linear-to-r ${activeOption.gradient} text-white font-medium rounded-xl transition-all focus:outline-none focus:ring-2 focus:ring-offset-2 disabled:opacity-50 disabled:cursor-not-allowed hover:shadow-lg`}
                  >
                    {isLoading ? (
                      <>
                        <svg
                          className="w-4 h-4 animate-spin"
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
                        Generating...
                      </>
                    ) : (
                      <>
                        <svg
                          className="w-4 h-4"
                          fill="none"
                          stroke="currentColor"
                          viewBox="0 0 24 24"
                        >
                          <path
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            strokeWidth={2}
                            d="M13 10V3L4 14h7v7l9-11h-7z"
                          />
                        </svg>
                        Autofill with AI
                      </>
                    )}
                  </button>
                </div>
              </div>
            </div>
          </div>

          {/* Error */}
          {error && (
            <div className="p-4 bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-xl text-red-700 dark:text-red-300 text-sm">
              {error}
            </div>
          )}

          {/* Success Banner */}
          {isSubmitted && (
            <div className="p-4 bg-green-50 dark:bg-green-900/20 border border-green-200 dark:border-green-800 rounded-xl flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-full bg-green-100 dark:bg-green-900/40 flex items-center justify-center">
                  <svg
                    className="w-5 h-5 text-green-600 dark:text-green-400"
                    fill="none"
                    stroke="currentColor"
                    viewBox="0 0 24 24"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth={2}
                      d="M5 13l4 4L19 7"
                    />
                  </svg>
                </div>
                <div>
                  <p className="font-medium text-green-800 dark:text-green-300">
                    Form Submitted Successfully
                  </p>
                  <p className="text-sm text-green-600 dark:text-green-400">
                    Your {activeOption.label.toLowerCase()} has been created
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={handleReset}
                className="px-4 py-2 text-sm font-medium text-green-700 dark:text-green-300 bg-green-100 dark:bg-green-900/40 rounded-lg hover:bg-green-200 dark:hover:bg-green-900/60 transition-colors"
              >
                Create Another
              </button>
            </div>
          )}

          {/* Form */}
          <form onSubmit={handleSubmit}>
            <div className="bg-white dark:bg-zinc-800 rounded-2xl border border-zinc-200 dark:border-zinc-700 shadow-sm overflow-hidden">
              <div className="px-6 py-4 border-b border-zinc-200 dark:border-zinc-700 flex items-center justify-between">
                <h3 className="font-semibold text-zinc-900 dark:text-white">
                  {activeOption.label} Form
                </h3>
                {isAutofilled && !isSubmitted && (
                  <span className="flex items-center gap-1.5 text-xs font-medium text-green-600 dark:text-green-400 bg-green-50 dark:bg-green-900/20 px-3 py-1 rounded-full">
                    <svg
                      className="w-3 h-3"
                      fill="none"
                      stroke="currentColor"
                      viewBox="0 0 24 24"
                    >
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        strokeWidth={2}
                        d="M13 10V3L4 14h7v7l9-11h-7z"
                      />
                    </svg>
                    AI Autofilled
                  </span>
                )}
              </div>

              <div className="p-6 space-y-5">
                {fields.map((field) => {
                  const value = formData[field] || "";
                  const isFilled = isAutofilled && value.length > 0;
                  const isMissing = isAutofilled && value.length === 0;

                  return (
                    <div key={field} className="space-y-1.5">
                      <label
                        htmlFor={`field-${field}`}
                        className="flex items-center gap-2 text-sm font-medium text-zinc-700 dark:text-zinc-300"
                      >
                        {fieldLabels[field] || field}
                        {isFilled && (
                          <svg
                            className="w-4 h-4 text-green-500"
                            fill="none"
                            stroke="currentColor"
                            viewBox="0 0 24 24"
                            aria-hidden="true"
                          >
                            <path
                              strokeLinecap="round"
                              strokeLinejoin="round"
                              strokeWidth={2}
                              d="M5 13l4 4L19 7"
                            />
                          </svg>
                        )}
                        {isMissing && (
                          <span className="inline-flex items-center gap-1 text-xs font-medium text-amber-600 dark:text-amber-400">
                            <svg
                              className="w-3.5 h-3.5"
                              fill="none"
                              stroke="currentColor"
                              viewBox="0 0 24 24"
                              aria-hidden="true"
                            >
                              <path
                                strokeLinecap="round"
                                strokeLinejoin="round"
                                strokeWidth={2}
                                d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-2.5L13.732 4c-.77-.833-1.964-.833-2.732 0L4.082 16.5c-.77.833.192 2.5 1.732 2.5z"
                              />
                            </svg>
                            Needs manual input
                          </span>
                        )}
                      </label>
                      {isTextArea(field) ? (
                        <textarea
                          id={`field-${field}`}
                          value={value}
                          onChange={(e) =>
                            handleFieldChange(field, e.target.value)
                          }
                          rows={4}
                          disabled={isSubmitted}
                          placeholder={`Enter ${(fieldLabels[field] || field).toLowerCase()}`}
                          className={`w-full px-4 py-3 bg-zinc-50 dark:bg-zinc-900 border rounded-xl text-zinc-900 dark:text-zinc-100 placeholder-zinc-400 dark:placeholder-zinc-500 focus:outline-none focus:ring-2 focus:ring-amber-500 focus:border-transparent transition-all resize-none disabled:opacity-60 disabled:cursor-not-allowed ${
                            isMissing
                              ? "border-amber-400 dark:border-amber-600 bg-amber-50/50 dark:bg-amber-900/10 ring-1 ring-amber-300 dark:ring-amber-700"
                              : isFilled
                                ? "border-green-300 dark:border-green-700 bg-green-50/50 dark:bg-green-900/10"
                                : "border-zinc-200 dark:border-zinc-700"
                          }`}
                          aria-invalid={isMissing}
                          aria-describedby={isMissing ? `field-${field}-hint` : undefined}
                        />
                      ) : (
                        <input
                          id={`field-${field}`}
                          type="text"
                          value={value}
                          onChange={(e) =>
                            handleFieldChange(field, e.target.value)
                          }
                          disabled={isSubmitted}
                          placeholder={`Enter ${(fieldLabels[field] || field).toLowerCase()}`}
                          className={`w-full px-4 py-3 bg-zinc-50 dark:bg-zinc-900 border rounded-xl text-zinc-900 dark:text-zinc-100 placeholder-zinc-400 dark:placeholder-zinc-500 focus:outline-none focus:ring-2 focus:ring-amber-500 focus:border-transparent transition-all disabled:opacity-60 disabled:cursor-not-allowed ${
                            isMissing
                              ? "border-amber-400 dark:border-amber-600 bg-amber-50/50 dark:bg-amber-900/10 ring-1 ring-amber-300 dark:ring-amber-700"
                              : isFilled
                                ? "border-green-300 dark:border-green-700 bg-green-50/50 dark:bg-green-900/10"
                                : "border-zinc-200 dark:border-zinc-700"
                          }`}
                          aria-invalid={isMissing}
                          aria-describedby={isMissing ? `field-${field}-hint` : undefined}
                        />
                      )}
                      {isMissing && (
                        <p
                          id={`field-${field}-hint`}
                          className="text-xs text-amber-600 dark:text-amber-400"
                        >
                          AI couldn&apos;t determine this field. Please fill it manually.
                        </p>
                      )}
                    </div>
                  );
                })}
              </div>

              {/* Form Actions */}
              {!isSubmitted && (
                <div className="px-6 py-4 border-t border-zinc-200 dark:border-zinc-700 bg-zinc-50 dark:bg-zinc-900/50 flex items-center justify-between">
                  <button
                    type="button"
                    onClick={handleReset}
                    className="px-4 py-2.5 text-sm font-medium text-zinc-600 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-zinc-100 transition-colors"
                  >
                    Clear Form
                  </button>
                  <button
                    type="submit"
                    disabled={fields.some((f) => !formData[f]?.trim())}
                    className={`flex items-center gap-2 px-6 py-2.5 bg-linear-to-r ${activeOption.gradient} text-white font-medium rounded-xl transition-all focus:outline-none focus:ring-2 focus:ring-offset-2 disabled:opacity-50 disabled:cursor-not-allowed hover:shadow-lg`}
                  >
                    <svg
                      className="w-4 h-4"
                      fill="none"
                      stroke="currentColor"
                      viewBox="0 0 24 24"
                    >
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        strokeWidth={2}
                        d="M5 13l4 4L19 7"
                      />
                    </svg>
                    Submit {activeOption.label}
                  </button>
                </div>
              )}
            </div>
          </form>

          {/* Submitted Data Preview */}
          {isSubmitted && (
            <div className="bg-white dark:bg-zinc-800 rounded-2xl border border-zinc-200 dark:border-zinc-700 shadow-sm overflow-hidden">
              <div className="px-6 py-4 border-b border-zinc-200 dark:border-zinc-700">
                <h3 className="font-semibold text-zinc-900 dark:text-white">
                  Submitted Data (JSON)
                </h3>
              </div>
              <div className="p-6">
                <pre className="bg-zinc-50 dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-700 rounded-xl p-4 text-sm text-zinc-800 dark:text-zinc-200 overflow-x-auto">
                  {JSON.stringify(formData, null, 2)}
                </pre>
              </div>
            </div>
          )}
        </div>
      </main>
    </div>
  );
}
