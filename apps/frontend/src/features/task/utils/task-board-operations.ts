import type { BoardState, ColumnId, Task } from "../types/task";
import { matchesTaskFilters, type TaskFilters } from "./task-filters";
import { getProjectName } from "./task-options";

/** Select tasks for all views while retaining their current column. */
export function selectTasks(
  board: BoardState,
  filters: TaskFilters,
): { columnId: ColumnId; task: Task }[] {
  return (Object.entries(board) as [ColumnId, Task[]][]).flatMap(
    ([columnId, tasks]) =>
      tasks
        .filter((task) =>
          matchesTaskFilters(
            task,
            columnId,
            filters,
            getProjectName(task.projectId),
          ),
        )
        .map((task) => ({ columnId, task })),
  );
}

/** Apply edits from a filtered view without deleting tasks hidden by its filters. */
export function mergeVisibleBoard(
  board: BoardState,
  visibleBoard: BoardState,
  updatedBoard: BoardState,
): BoardState {
  const editedIds = new Set([
    ...Object.values(visibleBoard)
      .flat()
      .map((task) => task.id),
    ...Object.values(updatedBoard)
      .flat()
      .map((task) => task.id),
  ]);
  return Object.fromEntries(
    (Object.entries(board) as [ColumnId, Task[]][]).map(([column, tasks]) => [
      column,
      [
        ...tasks.filter((task) => !editedIds.has(task.id)),
        ...updatedBoard[column],
      ],
    ]),
  ) as BoardState;
}
