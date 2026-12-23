"use client";

import * as React from "react";

import { toast } from "@/components/ui/toast";

import type { BoardState, ColumnId, Task, TaskRecord } from "../types/task";
import { flattenBoard, reconcileOrders, toBoard } from "../utils/task-board";
import { columnIds } from "../utils/task-options";

const mapTasks = (board: BoardState, change: (task: Task) => Task) =>
  Object.fromEntries(
    columnIds.map((id) => [id, board[id].map(change)]),
  ) as BoardState;

/** The board shared by every view. Changes last while the page is open. */
export function useTaskBoard(initial: readonly TaskRecord[]) {
  const [board, setBoardState] = React.useState(() => toBoard(initial));

  const setBoard = React.useCallback(
    (next: BoardState | ((current: BoardState) => BoardState)) =>
      setBoardState((current) =>
        // Views move cards inside the column arrays; keep the one shared order in step.
        reconcileOrders(typeof next === "function" ? next(current) : next),
      ),
    [],
  );

  /** New tasks (dialog, a table row, or rows pasted from a spreadsheet) come last. */
  const addTasks = React.useCallback(
    (items: { task: Task; column: ColumnId }[]) =>
      setBoardState((current) => {
        let last = Math.max(
          0,
          ...flattenBoard(current).map((item) => item.order),
        );
        const value = { ...current };
        for (const { task, column } of items)
          value[column] = [...value[column], { ...task, order: ++last }];
        return value;
      }),
    [],
  );

  const removeTask = React.useCallback((taskId: string) => {
    setBoardState(
      (current) =>
        Object.fromEntries(
          columnIds.map((id) => [
            id,
            current[id].filter((task) => task.id !== taskId),
          ]),
        ) as BoardState,
    );
    toast.add({ title: "Task deleted", type: "success" });
  }, []);

  /** A tag, feature, or milestone renamed (`to`), or a tag deleted (`to` = null), in an editor. */
  const applyNameChange = React.useCallback(
    (
      projectId: string,
      field: "tags" | "feature" | "milestone",
      from: string,
      to: string | null,
    ) =>
      setBoardState((current) =>
        mapTasks(current, (task) => {
          if (task.projectId !== projectId) return task;
          if (field !== "tags")
            return task[field] === from && to !== null
              ? { ...task, [field]: to }
              : task;
          if (!task.tags.includes(from)) return task;
          return {
            ...task,
            tags:
              to === null
                ? task.tags.filter((name) => name !== from)
                : task.tags.map((name) => (name === from ? to : name)),
          };
        }),
      ),
    [],
  );

  return { board, setBoard, addTasks, removeTask, applyNameChange };
}
