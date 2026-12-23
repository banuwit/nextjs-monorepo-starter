/** Task status; each status is one column of the board. */
export type ColumnId =
  "not-started" | "to-do" | "in-progress" | "in-review" | "done" | "cancel";

export type Column = {
  id: ColumnId;
  title: string;
};

export type TaskScope = "in-scope" | "change-request" | "revision" | "issue";

export type TaskChecklistItem = {
  id: string;
  text: string;
  done: boolean;
};

/** A named group of to-do items inside a task. */
export type TaskChecklist = {
  id: string;
  title: string;
  items: TaskChecklistItem[];
};

export type Task = {
  id: string;
  /**
   * Position in the one manual order shared by all tasks (not per status). Every view shows tasks
   * by this order, filtered per column or group. May be fractional after a move.
   */
  order: number;
  /** Id of the project the task belongs to. */
  projectId: string;
  scope: TaskScope;
  /** A feature of the project; the options depend on `projectId`. */
  feature: string;
  /** A milestone of the project; the options depend on `projectId`. */
  milestone: string;
  title: string;
  /** Project member in charge of the task; the options depend on `projectId`. */
  personInCharge: string;
  /** `yyyy-MM-dd`. */
  startDate: string;
  /** `yyyy-MM-dd`. */
  dueDate: string;
  note: string;
  /** To-do groups; a task can hold any number of them. */
  checklists: TaskChecklist[];
  /** Tag names of the project, as markers; the options depend on `projectId`. */
  tags: string[];
};

export type BoardState = Record<ColumnId, Task[]>;

/** Editable name of a project: a feature or a milestone. */
export type ProjectItem = { value: string; label: string };
export type ProjectItemKind = "feature" | "milestone";
export type ProjectTag = ProjectItem & { color: TagColor };

/** Lists a task picks from; each project has its own. */
export type TaskProject = {
  value: string;
  label: string;
  members: { label: string; role: string }[];
  features: ProjectItem[];
  milestones: ProjectItem[];
  tags: ProjectTag[];
};

/** A task with the column it sits in, as the sample data stores it. */
export type TaskRecord = Task & { columnId: ColumnId };

export type TagColor =
  | "red"
  | "orange"
  | "amber"
  | "yellow"
  | "lime"
  | "green"
  | "emerald"
  | "teal"
  | "cyan"
  | "sky"
  | "blue"
  | "indigo"
  | "violet"
  | "purple"
  | "fuchsia"
  | "pink"
  | "rose"
  | "slate"
  | "gray"
  | "zinc"
  | "neutral"
  | "stone";
