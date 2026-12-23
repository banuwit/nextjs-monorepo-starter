// Data contoh untuk dashboard pribadi; belum terhubung ke API.
import type {
  MyProject,
  MyTask,
} from "@/features/dashboard/my/types/dashboard";

import { initialProjects } from "./project.mock";
import { initialTasks, taskProjects } from "./task.mock";

/** Orang di `task.mock.ts` yang tugas dan project-nya dipakai sebagai milik akun yang masuk. */
export const PERSON = "Ethan Brooks";

/**
 * "Hari ini" menurut data contoh. Semua tenggat digeser sebesar selisihnya dengan hari ini,
 * supaya selalu ada tugas terlambat dan tugas yang akan datang. Karena itu tanggalnya berbeda
 * dari `/task` dan `/project`.
 */
const SAMPLE_TODAY = "2026-10-08";
const DAY = 86_400_000;

/** Penggeser tanggal data contoh ke sekitar hari ini; tanggal kosong tetap kosong. */
export function sampleDateShift(today: string) {
  const shift = Date.parse(today.slice(0, 10)) - Date.parse(SAMPLE_TODAY);
  return (date: string) =>
    date &&
    new Date(Math.round((Date.parse(date) + shift) / DAY) * DAY)
      .toISOString()
      .slice(0, 10);
}

export function myDashboardData(today: string): {
  tasks: MyTask[];
  projects: MyProject[];
} {
  const move = sampleDateShift(today);
  const names = new Map(initialProjects.map(({ id, name }) => [id, name]));
  const mine = new Set(
    taskProjects
      .filter(({ members }) => members.some(({ label }) => label === PERSON))
      .map(({ value }) => value),
  );

  return {
    tasks: initialTasks
      .filter((task) => task.personInCharge === PERSON)
      .map((task) => ({
        id: task.id,
        title: task.title,
        projectId: task.projectId,
        projectName: names.get(task.projectId) ?? task.projectId,
        status: task.columnId,
        dueDate: move(task.dueDate),
      })),
    projects: initialProjects.flatMap((project) => {
      const { id, name, client, status, progress, dueDate } = project;
      if (status === "completed" || !mine.has(id)) return [];
      const tasks = initialTasks.filter(
        (task) => task.projectId === id && task.columnId !== "cancel",
      );
      return {
        id,
        name,
        client,
        status,
        progress,
        dueDate: move(dueDate),
        openTasks: tasks.filter((task) => task.columnId !== "done").length,
        totalTasks: tasks.length,
      };
    }),
  };
}
