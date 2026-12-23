// Data contoh untuk My Task; belum terhubung ke API.
import type { MyTask } from "@/features/my-task/types/my-task";

import { PERSON, sampleDateShift } from "./dashboard-my.mock";
import { initialProjects } from "./project.mock";
import { initialTasks } from "./task.mock";

/** Tugas milik akun yang masuk dari semua project, dengan tanggal yang sama seperti My Dashboard. */
export function myTasksData(today: string): MyTask[] {
  const move = sampleDateShift(today);
  const names = new Map(initialProjects.map(({ id, name }) => [id, name]));
  return initialTasks
    .filter((task) => task.personInCharge === PERSON)
    .map((task) => ({
      id: task.id,
      title: task.title,
      projectId: task.projectId,
      projectName: names.get(task.projectId) ?? task.projectId,
      milestone: task.milestone,
      feature: task.feature,
      scope: task.scope,
      status: task.columnId,
      startDate: move(task.startDate),
      dueDate: move(task.dueDate),
      tags: task.tags,
      note: task.note,
      checklists: task.checklists,
    }));
}
