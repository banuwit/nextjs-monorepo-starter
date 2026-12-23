/** Project fields the task pages show. */
export type TaskPageProject = {
  id: string;
  name: string;
  client: string;
  owner: string;
  status: "planned" | "active" | "on-hold" | "completed";
  startDate: string;
  dueDate: string;
  progress: number;
};
