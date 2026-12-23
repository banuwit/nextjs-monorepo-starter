import { z } from "zod";

/** Whole US dollars; an empty input means no limit. */
export const spendLimitSchema = z
  .string()
  .trim()
  .regex(/^\d*$/, "Use whole dollars, without separators.")
  .transform((value) => (value === "" ? null : Number(value)))
  .refine(
    (value) => value === null || (value >= 1 && value <= 1_000_000),
    "Enter an amount from $1 to $1,000,000.",
  );
