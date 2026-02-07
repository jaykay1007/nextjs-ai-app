import { z } from "zod";

export const jobPostSchema = z.object({
  title: z.string().describe("Job title, e.g. Senior React Developer"),
  description: z
    .string()
    .describe("Professional job description, 2-3 sentences"),
  skills: z
    .string()
    .describe("Comma-separated list of required skills"),
  experience: z
    .string()
    .describe("Required experience, e.g. 5+ years"),
  location: z.string().describe("Job location, e.g. Chennai"),
});

export const supportTicketSchema = z.object({
  category: z
    .enum(["Bug", "Feature Request", "Account Issue", "Performance", "Other"])
    .describe("Ticket category"),
  description: z
    .string()
    .describe("Clear, concise description of the issue"),
  stepsToReproduce: z
    .string()
    .describe("Steps to reproduce the issue, separated by →"),
  priority: z
    .enum(["Low", "Medium", "High", "Critical"])
    .describe("Priority level based on severity"),
  platform: z
    .string()
    .describe("Platform or environment where the issue occurs"),
});

export const resumeSchema = z.object({
  summary: z
    .string()
    .describe("Professional summary, 2-3 sentences"),
  skills: z
    .string()
    .describe("Comma-separated list of key skills"),
  experienceHighlights: z
    .string()
    .describe("3 bullet points of experience highlights, separated by newlines"),
  education: z
    .string()
    .describe("Education background"),
  certifications: z
    .string()
    .describe("Relevant certifications, comma-separated. Use 'None' if not applicable"),
});

export const emailSchema = z.object({
  subject: z.string().describe("Email subject line"),
  body: z.string().describe("Full email body, professional tone"),
  tone: z
    .enum(["Formal", "Friendly", "Urgent", "Casual"])
    .describe("Tone of the email"),
  suggestedAction: z
    .string()
    .describe("Suggested next action for the recipient"),
});

export type JobPost = z.infer<typeof jobPostSchema>;
export type SupportTicket = z.infer<typeof supportTicketSchema>;
export type Resume = z.infer<typeof resumeSchema>;
export type Email = z.infer<typeof emailSchema>;
