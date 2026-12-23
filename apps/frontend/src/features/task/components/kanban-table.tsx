"use client";

import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { columns } from "@/mocks/task.mock";
import { taskOpenId } from "./task-detail-sheet";
import type { ColumnId, Task } from "../types/task";

const columnTitles = new Map(columns.map(({ id, title }) => [id, title]));

export function KanbanTable({
  tasks,
  onOpen,
}: {
  /** Already filtered and sorted by the page. */
  tasks: { columnId: ColumnId; task: Task }[];
  onOpen: (taskId: string) => void;
}) {
  return (
    <div className="flex min-h-0 flex-1 flex-col bg-muted/25 px-4 py-4 lg:px-5 lg:py-5">
      <div className="min-h-0 flex-1 overflow-auto rounded-xl border bg-card">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Task</TableHead>
              <TableHead>Status</TableHead>
              <TableHead>Priority</TableHead>
              <TableHead>Owner</TableHead>
              <TableHead>Team</TableHead>
              <TableHead>Due date</TableHead>
              <TableHead>Progress</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {tasks.length ? (
              tasks.map(({ columnId, task }) => (
                <TableRow key={task.id}>
                  <TableCell className="font-medium">
                    <button
                      type="button"
                      id={taskOpenId(task.id)}
                      className="max-w-full truncate rounded-sm text-left outline-none hover:underline focus-visible:ring-2 focus-visible:ring-ring/50"
                      onClick={() => onOpen(task.id)}
                    >
                      {task.title}
                    </button>
                  </TableCell>
                  <TableCell>{columnTitles.get(columnId)}</TableCell>
                  <TableCell>{task.priority}</TableCell>
                  <TableCell>{task.owner.name}</TableCell>
                  <TableCell>{task.team}</TableCell>
                  <TableCell>{task.dueDate}</TableCell>
                  <TableCell>{task.progress}%</TableCell>
                </TableRow>
              ))
            ) : (
              <TableRow>
                <TableCell
                  colSpan={7}
                  className="py-8 text-center text-muted-foreground"
                >
                  No tasks to display.
                </TableCell>
              </TableRow>
            )}
          </TableBody>
        </Table>
      </div>
    </div>
  );
}
