import { z } from "zod";

export const DOCUMENT_CATEGORIES = [
  "Contract",
  "Compliance",
  "Policy",
  "Other",
] as const;

const MAX_FILE_SIZE = 10 * 1024 * 1024;

export const profileDocumentSchema = z.object({
  // An empty file input submits a nameless, zero-byte file.
  file: z
    .instanceof(File, { error: "Choose a file." })
    .refine(
      (file) => file.size > 0,
      "Choose a file. Empty files cannot be added.",
    )
    .refine(
      (file) => file.size <= MAX_FILE_SIZE,
      "The file must be 10 MB or smaller.",
    ),
  name: z
    .string()
    .trim()
    .min(2, "Document name must be at least 2 characters.")
    .max(80, "Document name must be 80 characters or fewer."),
  category: z.enum(DOCUMENT_CATEGORIES, "Choose a category."),
});

export type ProfileDocumentValues = z.infer<typeof profileDocumentSchema>;
