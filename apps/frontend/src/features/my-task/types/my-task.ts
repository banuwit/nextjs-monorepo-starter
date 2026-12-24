export type MyTaskStatus =
  "not-started" | "to-do" | "in-progress" | "in-review" | "done" | "cancel";

export type MyTaskScope = "in-scope" | "change-request" | "revision" | "issue";

export type MyTaskChecklist = {
  id: string;
  title: string;
  items: { id: string; text: string; done: boolean }[];
};

/** A task assigned to the signed-in person, from any project. */
export type MyTask = {
  id: string;
  title: string;
  projectId: string;
  projectName: string;
  milestone: string;
  feature: string;
  scope: MyTaskScope;
  status: MyTaskStatus;
  /** `yyyy-MM-dd`, or empty. */
  startDate: string;
  /** `yyyy-MM-dd`, or empty. */
  dueDate: string;
  tags: string[];
  note: string;
  checklists: MyTaskChecklist[];
};

export type MyTaskGroup =
  "status" | "project" | "milestone" | "feature" | "scope";
