export function greetingFor(hour: number) {
  if (hour < 5) return "Working late";
  if (hour < 12) return "Good morning";
  if (hour < 18) return "Good afternoon";
  return "Good evening";
}

/** "8 days left", "1 day left", "due today", or "2 days overdue". */
export function daysLeftLabel(days: number) {
  if (days === 0) return "due today";
  const count = Math.abs(days);
  return `${count} ${count === 1 ? "day" : "days"} ${days > 0 ? "left" : "overdue"}`;
}

export function formatClock(seconds: number) {
  const minutes = Math.floor(seconds / 60);
  return `${String(minutes).padStart(2, "0")}:${String(seconds % 60).padStart(2, "0")}`;
}

export function formatMinutes(total: number) {
  const hours = Math.floor(total / 60);
  const minutes = total % 60;
  if (!hours) return `${minutes}m`;
  return minutes ? `${hours}h ${minutes}m` : `${hours}h`;
}

/** Validates a new task title. Returns an error message or null. */
export function taskTitleError(title: string) {
  const trimmed = title.trim();
  if (!trimmed) return "Enter a task name.";
  if (trimmed.length > 80) return "Keep the task name under 80 characters.";
  return null;
}
