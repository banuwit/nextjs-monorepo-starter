/** Whether a change is good news, bad news, or neither for the reader. */
export type DeltaSentiment = "good" | "bad" | "neutral";

export type DeltaDirection = "up" | "down" | "flat";

export type Delta = {
  value: string;
  direction: DeltaDirection;
  sentiment: DeltaSentiment;
};

export type KpiItem = {
  label: string;
  value: string;
  delta?: Delta;
  /** Short comparison text shown after the delta, e.g. "vs last month". */
  context?: string;
  /** Recent values for a sparkline, oldest first. */
  trend?: readonly number[];
};

export type MyTaskStatus =
  "not-started" | "to-do" | "in-progress" | "in-review" | "done" | "cancel";

export type MyTask = {
  id: string;
  title: string;
  projectId: string;
  projectName: string;
  status: MyTaskStatus;
  /** `yyyy-MM-dd`, or `""` without a due date. */
  dueDate: string;
};

export type MyProject = {
  id: string;
  name: string;
  client: string;
  status: "planned" | "active" | "on-hold";
  progress: number;
  dueDate: string;
  /** Tasks of the whole team that are not done, out of all tasks that count. */
  openTasks: number;
  totalTasks: number;
};
