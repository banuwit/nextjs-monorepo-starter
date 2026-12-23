import { columnIds, columns } from "./task-options";
import type { BoardState, ColumnId, Task, TaskRecord } from "../types/task";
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

/** Tasks by column, each column in the one manual order. */
export function toBoard(tasks: readonly TaskRecord[]): BoardState {
  const board = Object.fromEntries(
    columnIds.map((id) => [id, [] as Task[]]),
  ) as BoardState;
  for (const { columnId, ...task } of [...tasks].sort(
    (a, b) => a.order - b.order,
  ))
    board[columnId].push(task);
  return board;
}

/** All tasks in the one manual order (not status first), each with its column. */
export function flattenBoard(board: BoardState): BoardTask[] {
  return columnIds
    .flatMap((columnId) => {
      const column = columns.find((item) => item.id === columnId);
      return (board[columnId] ?? []).map((task) => ({
        ...task,
        columnId,
        columnTitle: column?.title ?? columnId,
      }));
    })
    .sort((a, b) => a.order - b.order || a.id.localeCompare(b.id));
}

/** Indices of one longest strictly increasing run of `values` (the ones that can stay put). */
function longestIncreasing(values: number[]): Set<number> {
  const tails: number[] = [];
  const previous: number[] = new Array(values.length).fill(-1);
  for (let index = 0; index < values.length; index++) {
    const value = values[index]!;
    let low = 0;
    let high = tails.length;
    while (low < high) {
      const middle = (low + high) >> 1;
      if (values[tails[middle]!]! < value) low = middle + 1;
      else high = middle;
    }
    previous[index] = low > 0 ? tails[low - 1]! : -1;
    tails[low] = index;
  }
  const keep = new Set<number>();
  for (
    let index = tails[tails.length - 1] ?? -1;
    index >= 0;
    index = previous[index]!
  )
    keep.add(index);
  return keep;
}

/**
 * Re-establishes "every column is sorted by `order`" after a view changed the column arrays
 * (drag, reorder). Tasks that stayed in sequence keep their order; the ones that moved get an
 * order between their new neighbours, so the one shared order stays meaningful in every view.
 */
export function reconcileOrders(board: BoardState): BoardState {
  let changed = false;
  const next = { ...board };
  for (const columnId of columnIds) {
    const tasks = board[columnId] ?? [];
    const keep = longestIncreasing(tasks.map((task) => task.order));
    if (keep.size === tasks.length) continue;
    changed = true;
    const fixed = [...tasks];
    let start = 0;
    while (start < fixed.length) {
      if (keep.has(start)) {
        start++;
        continue;
      }
      let end = start;
      while (end < fixed.length && !keep.has(end)) end++;
      const low = start > 0 ? fixed[start - 1]!.order : undefined;
      const high = end < fixed.length ? fixed[end]!.order : undefined;
      const count = end - start;
      for (let offset = 0; offset < count; offset++) {
        const order =
          low !== undefined && high !== undefined
            ? low + ((high - low) * (offset + 1)) / (count + 1)
            : low !== undefined
              ? low + offset + 1
              : high !== undefined
                ? high - (count - offset)
                : offset + 1;
        fixed[start + offset] = { ...fixed[start + offset]!, order };
      }
      start = end;
    }
    next[columnId] = fixed;
  }
  return changed ? next : board;
}

/** Where a task lands in the one manual order: before / after a task, or last when neither is given. */
export type Placement = { beforeId?: string | null; afterId?: string | null };

/**
 * Moves one task within `tasks` (already in manual order) and gives it an order between its new
 * neighbours. The neighbours are in the whole list, so a card dropped between two cards of a group
 * lands between them even when other groups' tasks sit in the middle.
 */
export function placeTask<T extends Task>(
  tasks: T[],
  taskId: string,
  placement: Placement,
): T[] {
  const moving = tasks.find((task) => task.id === taskId);
  if (!moving) return tasks;
  const rest = tasks.filter((task) => task.id !== taskId);
  let index = rest.length;
  const before = placement.beforeId
    ? rest.findIndex((task) => task.id === placement.beforeId)
    : -1;
  if (before >= 0) index = before;
  else {
    const after = placement.afterId
      ? rest.findIndex((task) => task.id === placement.afterId)
      : -1;
    if (after >= 0) index = after + 1;
  }
  const previous = rest[index - 1]?.order;
  const following = rest[index]?.order;
  const order =
    previous === undefined
      ? following === undefined
        ? 1
        : following - 1
      : following === undefined
        ? previous + 1
        : (previous + following) / 2;
  return [...rest.slice(0, index), { ...moving, order }, ...rest.slice(index)];
}

export function cloneBoardTask(task: BoardTask): BoardTask {
  return {
    ...task,
    checklists: task.checklists.map((group) => ({
      ...group,
      items: group.items.map((item) => ({ ...item })),
    })),
  };
}

export function boardFromTasks(tasks: BoardTask[]): BoardState {
  const next = Object.fromEntries(
    columnIds.map((columnId) => [columnId, [] as Task[]]),
  ) as BoardState;

  for (const task of tasks) {
    const { columnId, columnTitle: _columnTitle, ...rest } = task;
    next[columnId].push(rest);
  }

  return next;
}

export function areBoardTasksEqual(left: BoardTask, right: BoardTask) {
  return JSON.stringify(left) === JSON.stringify(right);
}
