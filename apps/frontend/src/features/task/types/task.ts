export type ColumnId = "ideas" | "planned" | "building" | "qa" | "shipped";

export type Column = {
  id: ColumnId;
  title: string;
};

export type TaskTeam =
  | "Backend"
  | "Data"
  | "Design"
  | "Docs"
  | "Finance Ops"
  | "Platform"
  | "Product"
  | "QA"
  | "Security";

export type TaskPriority = "High" | "Medium" | "Low";

export type TaskInsightLabel = "Attachments" | "Comments" | "Documents";

export type TaskInsight = {
  label: TaskInsightLabel;
  count: number;
};

export type TaskOwnerProfile = {
  name: string;
  tone: string;
};

export type TaskChecklistItem = { id: string; text: string; done: boolean };

export type TaskChecklist = {
  id: string;
  title: string;
  items: TaskChecklistItem[];
};

export type Task = {
  id: string;
  title: string;
  description: string;
  priority: TaskPriority;
  dueDate: string;
  startDate?: string;
  progress: number;
  owner: TaskOwnerProfile;
  team: TaskTeam;
  insights: TaskInsight[];
  /** To-do groups; while they have items, `progress` follows them. */
  checklists?: TaskChecklist[];
};

export type BoardState = Record<ColumnId, Task[]>;
