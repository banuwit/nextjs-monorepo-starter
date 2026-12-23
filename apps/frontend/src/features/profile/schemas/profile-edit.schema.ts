import { z } from "zod";

export const WORKPLACES = ["Remote", "Hybrid", "On-site"] as const;

export const profileEditSchema = z.object({
  jobTitle: z
    .string()
    .trim()
    .min(2, "Job title must be at least 2 characters.")
    .max(60, "Job title must be 60 characters or fewer."),
  workplace: z.enum(WORKPLACES, "Choose a workplace."),
  timeZone: z
    .string()
    .trim()
    .regex(
      /^UTC([+-](0?\d|1[0-4])(:[0-5]\d)?)?$/,
      "Use a UTC offset, e.g. UTC+7 or UTC+5:30.",
    ),
  bio: z
    .string()
    .trim()
    .min(1, "Write a short introduction.")
    .max(600, "About must be 600 characters or fewer."),
});

export type ProfileEditValues = z.infer<typeof profileEditSchema>;
