import { initialTasks, taskProjects } from "@/mocks/task.mock";

import type { Project, ProjectMember } from "../types/project";

const boardOf = (projectId: string) =>
  taskProjects.find((board) => board.value === projectId);

/** Project yang dibuat di browser belum punya board task. */
export const hasBoard = (projectId: string) => !!boardOf(projectId);

/** Project yang tersimpan sebelum ada daftar anggota memakai anggota contoh dari board. */
export const membersOf = (project: Project): ProjectMember[] =>
  project.members ?? boardOf(project.id)?.members ?? [];

/** Jumlah task di board yang dipegang seseorang. */
export const assignedTaskCount = (projectId: string, person: string) =>
  initialTasks.filter(
    (task) => task.projectId === projectId && task.personInCharge === person,
  ).length;

/** Fitur project di board beserta jumlah task-nya. */
export const featuresOf = (projectId: string) =>
  (boardOf(projectId)?.features ?? []).map(({ label }) => ({
    label,
    taskCount: initialTasks.filter(
      (task) => task.projectId === projectId && task.feature === label,
    ).length,
  }));
