import type { TaskProject } from "@/features/task/types/task";

import { taskProjects } from "./task.mock";

type ProjectMember = TaskProject["members"][number];

/** Written by `/project`; the task board reads the members from it. */
export const projectStorageKey = "workspace.projects.v1";

const isText = (value: unknown) =>
  typeof value === "string" && !!value.trim() && value.length <= 80;

/** Named members with a role, nobody twice. Stored data can hold anything. */
export function isMemberList(value: unknown): value is ProjectMember[] {
  return (
    Array.isArray(value) &&
    value.every((item) => isText(item?.label) && isText(item?.role)) &&
    new Set(value.map((item) => item.label)).size === value.length
  );
}

/** Sample board projects, with the members saved on `/project` where there are any. */
export function withStoredMembers(raw: string | null): TaskProject[] {
  let stored: { id?: unknown; members?: unknown }[] = [];
  try {
    const projects = JSON.parse(raw ?? "null")?.projects;
    if (Array.isArray(projects)) stored = projects;
  } catch {
    // Unreadable storage: `/project` reports it, the board keeps the sample members.
  }
  return taskProjects.map((project) => {
    const members = stored.find((item) => item?.id === project.value)?.members;
    return isMemberList(members) ? { ...project, members } : project;
  });
}
