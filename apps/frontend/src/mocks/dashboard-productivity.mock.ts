// Data contoh untuk dashboard Productivity; belum terhubung ke API.

export type ProductivityTask = {
  id: string;
  title: string;
  tag: string;
  time: string;
  done: boolean;
};

export const productivityTasks: ProductivityTask[] = [
  { id: "task-1", title: "Finalize Q4 roadmap", tag: "Work", time: "10:00", done: false },
  { id: "task-2", title: "Review design system updates", tag: "Design", time: "11:30", done: true },
  { id: "task-3", title: "Reply to important emails", tag: "Admin", time: "14:00", done: false },
  { id: "task-4", title: "Plan content for next week", tag: "Content", time: "16:30", done: false },
  { id: "task-5", title: "Prepare weekly team sync notes", tag: "Planning", time: "18:00", done: false },
];

export const productivityTaskTags = ["Work", "Design", "Admin", "Content", "Planning"] as const;

/** ISO day `n` days after `today` (an ISO timestamp at noon UTC). */
function daysFrom(today: string, n: number) {
  const date = new Date(today);
  date.setUTCDate(date.getUTCDate() + n);
  return date.toISOString().slice(0, 10);
}

const projects = [
  { title: "Q4 Roadmap", status: "In progress", description: "Ship better, ship smarter.", progress: 68, dueIn: 8 },
  { title: "Website Redesign", status: "Planning", description: "Clean, modern, and fast.", progress: 42, dueIn: 22 },
  { title: "Onboarding", status: "Planning", description: "Trim first-run steps.", progress: 31, dueIn: 15 },
] as const;

export const productivityProjects = (today: string) =>
  projects.map(({ dueIn, ...project }) => ({ ...project, due: daysFrom(today, dueIn) }));

const notes = [
  { title: "Design principles that scale", daysAgo: 0 },
  { title: "Content ideas for next month", daysAgo: 1 },
  { title: "Lessons from the week", daysAgo: 5 },
  { title: "Books I'm reading", daysAgo: 7 },
] as const;

export const productivityNotes = (today: string) =>
  notes.map(({ daysAgo, ...note }) => ({ ...note, date: daysFrom(today, -daysAgo) }));

export const productivityGoals = { completed: 4, total: 6 } as const;

/** Focus minutes already logged today before this session. */
export const productivityFocusLoggedMinutes = 80;
