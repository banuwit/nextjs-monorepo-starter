import type { ProfileColumns, ProfileState } from "../types/profile";

/** Shows the edited values wherever the profile repeats them. */
export function applyProfileState(
  columns: ProfileColumns,
  state: ProfileState,
): ProfileColumns {
  const values: Record<string, string> = {
    "Job title": state.jobTitle,
    Workplace: state.workplace,
    "Time zone": state.timeZone,
    "Engagement status": state.active ? "Active" : "Inactive",
  };
  return columns.map((column) =>
    column.map((field) => ({
      label: field.label,
      value: values[field.label] ?? field.value,
    })),
  );
}

export function formatProfileDate(date: Date, month: "long" | "short") {
  return date.toLocaleDateString("en-US", {
    month,
    day: "numeric",
    year: "numeric",
  });
}
