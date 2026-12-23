import { z } from "zod";

export const DUE_WITHOUT_START = "Fill the start date before the due date.";

/** Rules for a task edited in the table view; selects are already constrained. */
export const taskEditSchema = z
  .object({
    projectId: z.string().min(1, "Select a project."),
    feature: z.string().min(1, "Select a feature of the project."),
    milestone: z.string().min(1, "Select a milestone of the project."),
    title: z.string().trim().min(1, "Task is required."),
    // Optional; "" means nobody.
    personInCharge: z.string(),
    // Both dates are optional; "" means no date.
    startDate: z.union([z.literal(""), z.iso.date("Use a valid date.")]),
    dueDate: z.union([z.literal(""), z.iso.date("Use a valid date.")]),
  })
  .check((context) => {
    const { startDate, dueDate } = context.value;
    if (dueDate && !startDate)
      context.issues.push({
        code: "custom",
        input: context.value,
        path: ["dueDate"],
        message: DUE_WITHOUT_START,
      });
    if (startDate && dueDate && dueDate < startDate)
      context.issues.push({
        code: "custom",
        input: context.value,
        path: ["dueDate"],
        message: "Due date cannot be before the start date.",
      });
  });
