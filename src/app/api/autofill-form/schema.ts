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

export const projectReportSchema = z.object({
  projectName: z
    .string()
    .describe("Name of the project"),
  status: z
    .string()
    .describe("Project status: On Track, At Risk, Delayed, or Completed"),
  summary: z
    .string()
    .describe("Executive summary of current project state, 3-4 sentences"),
  milestones: z
    .string()
    .describe("Key milestones with status, each on a new line starting with •"),
  blockers: z
    .string()
    .describe("Current risks or blockers, each on a new line starting with •"),
  nextSteps: z
    .string()
    .describe("Planned next actions, each on a new line starting with •"),
  deadline: z
    .string()
    .describe("Project deadline or target date"),
  teamSize: z
    .string()
    .describe("Number of team members involved"),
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
export type ProjectReport = z.infer<typeof projectReportSchema>;
export type Email = z.infer<typeof emailSchema>;
