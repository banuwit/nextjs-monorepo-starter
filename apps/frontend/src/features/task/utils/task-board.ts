import { columnIds } from "@/mocks/task.mock";
import type { BoardState, ColumnId } from "../types/task";
import type { BoardTask } from "../types/task-board";

function isColumnId(id: string): id is ColumnId {
  return columnIds.includes(id as ColumnId);
}

export function findColumnId(
  board: BoardState,
  id: string,
): ColumnId | undefined {
  if (isColumnId(id)) return id;
  return columnIds.find((columnId) =>
    board[columnId].some((task) => task.id === id),
  );
}

export function findTask(board: BoardState, id: string) {
  for (const columnId of columnIds) {
    const task = board[columnId].find((item) => item.id === id);
    if (task) return task;
  }
  return undefined;
}

export function cloneBoardTask(task: BoardTask): BoardTask {
  return {
    ...task,
    owner: { ...task.owner },
    insights: task.insights.map((insight) => ({ ...insight })),
  };
}

export function areBoardTasksEqual(left: BoardTask, right: BoardTask) {
  return (
    left.id === right.id &&
    left.title === right.title &&
    left.description === right.description &&
    left.priority === right.priority &&
    left.dueDate === right.dueDate &&
    left.startDate === right.startDate &&
    left.progress === right.progress &&
    left.team === right.team &&
    left.columnId === right.columnId &&
    left.owner.name === right.owner.name
  );
}
