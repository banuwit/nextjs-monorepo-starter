"use client";

import {
  createContext,
  useContext,
  useEffect,
  useRef,
  useState,
  type Dispatch,
  type SetStateAction,
  type ReactNode,
} from "react";
import type { ColumnDef } from "@tanstack/react-table";
import {
  ArrowDown,
  ArrowUp,
  ChevronRight,
  PanelRight,
  Plus,
  Redo2,
  Trash2,
  Undo2,
  X,
} from "lucide-react";

import { DataGridClient } from "@/components/data-grid/data-grid-client";
import type { DataGridFeatures } from "@/components/data-grid/data-grid-features";
import { DataGridHeader } from "@/components/data-grid/data-grid-header";
import { DataGridRowDragHandle } from "@/components/data-grid/data-grid-row-dnd";
import {
  DataGridCellEditor,
  DataGridSheetEditing,
  useDataGridSheetEditing,
} from "@/components/data-grid/data-grid-sheet-editing";
import type {
  CellChange,
  CellPosition,
} from "@/components/data-grid/data-grid-sheet-range";
import { ComboboxFilter } from "@/components/filter/combobox-filter";
import { FormDatePicker } from "@/components/form/form-date-picker";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  ContextMenuGroup,
  ContextMenuItem,
  ContextMenuSeparator,
} from "@/components/ui/context-menu";
import { Input } from "@/components/ui/input";
import { toast } from "@/components/ui/toast";
import { cn } from "@/lib/utils";

import type { BoardState, ColumnId, Task } from "../types/task";
import { boardFromTasks, flattenBoard, placeTask } from "../utils/task-board";
import { matchesTaskFilters, type TaskFilters } from "../utils/task-filters";
import { groupToneClass } from "../utils/task-group-tone";
import {
  formatTaskDate,
  getProjectName,
  isTaskOverdue,
} from "../utils/task-options";
import {
  applyDraftEdits,
  applySheetEdits,
  createSheetDraftsFromText,
  draftToRow,
  draftToTask,
  getSheetOptions,
  getSheetText,
  isDraftId,
  missingDraftFields,
  newSheetDraft,
  restoreSheetEntries,
  sheetFields,
  type SheetDraft,
  type SheetEntry,
  type SheetField,
  type SheetFieldConfig,
  requiredSheetFields,
} from "../utils/task-sheet";
import {
  getTaskFieldValue,
  groupLabel,
  sortByGroup,
  updateTaskDraft,
  type GroupField,
  type TaskDraft,
} from "../utils/task-table";
import { ItemCreateDialog, type NewItem } from "./item-create-dialog";
import { TaskPerson, TaskScopeBadge, TaskStatusBadge } from "./task-meta";
import { useTaskReference } from "./task-reference";
import { EditItemsButton } from "./task-items-editor";
import { TaskTags, TaskTagsPicker } from "./task-tags";

interface KanbanTableProps {
  board: BoardState;
  filters: TaskFilters;
  onBoardChange: (board: BoardState) => void;
  onOpen: (taskId: string) => void;
  onAddTasks: (items: { task: Task; column: ColumnId }[]) => void;
  /** Rows being added that still miss required cells; the page keeps them across views. */
  drafts: SheetDraft[];
  onDraftsChange: Dispatch<SetStateAction<SheetDraft[]>>;
  /** Deletes a task (asked for in the right-click menu, after a confirmation). */
  onDelete: (taskId: string) => void;
  /** Column to group rows by; `null` shows one flat list. */
  groupBy: GroupField | null;
}

/** Changes kept for undo; older ones are dropped. */
const HISTORY_LIMIT = 100;

const SheetContext = createContext<{
  /** Sheet row of each task on screen (rows of collapsed groups have none). */
  rowOf: Map<string, number>;
  /** Writes one value; returns why it was not written. */
  write: (id: string, field: SheetField, text: string) => string | undefined;
  open: (taskId: string) => void;
  /** Throws away a draft row. */
  discard: (draftId: string) => void;
  /** Starts creating a milestone or feature that the search did not find. */
  create: (
    taskId: string,
    kind: "milestone" | "feature",
    query: string,
  ) => void;
} | null>(null);

function useSheet() {
  const sheet = useContext(SheetContext);
  if (!sheet) throw new Error("Task sheet cells require SheetContext.");
  return sheet;
}

/** What an empty optional cell asks for; shown only while it is the active cell. */
const emptyPlaceholders: Partial<Record<SheetField, string>> = {
  personInCharge: "Select person",
  startDate: "Pick a date",
  dueDate: "Pick a date",
  tags: "Add tags",
  note: "Add note",
};

function cellDisplay(task: TaskDraft, field: SheetField) {
  const value = getTaskFieldValue(task, field);
  // Only a draft row has empty required cells.
  if (!value && requiredSheetFields.includes(field))
    return (
      <span className="truncate text-xs font-medium text-destructive">
        Required
      </span>
    );
  const placeholder = emptyPlaceholders[field];
  if (!value && placeholder)
    return (
      <span className="invisible truncate text-muted-foreground in-data-active:visible">
        {placeholder}
      </span>
    );
  switch (field) {
    case "scope":
      return <TaskScopeBadge scope={task.scope} />;
    case "personInCharge":
      return <TaskPerson name={task.personInCharge} />;
    case "startDate":
    case "dueDate": {
      // Plain text, no icon, so the date has the whole cell.
      const overdue =
        field === "dueDate" && isTaskOverdue(task.dueDate, task.columnId);
      return (
        <span
          className={cn(
            "min-w-0 flex-1 truncate tabular-nums",
            overdue && "font-medium text-destructive",
          )}
          title={overdue ? "Overdue" : undefined}
        >
          {formatTaskDate(value)}
          {overdue ? <span className="sr-only"> (overdue)</span> : null}
        </span>
      );
    }
    case "columnId":
      return <TaskStatusBadge columnId={task.columnId} />;
    case "tags":
      return (
        <TaskTags
          projectId={task.projectId}
          tags={task.tags}
          className="flex-nowrap overflow-hidden"
        />
      );
    default:
      return (
        <span className="min-w-0 flex-1 truncate" title={value || undefined}>
          {value || <span className="text-muted-foreground">—</span>}
        </span>
      );
  }
}

// The search box fills the cell flush, without its own frame or focus ring.
const inputEditorClass =
  "h-9 w-full rounded-none border-0 bg-transparent shadow-none has-[[data-slot=input-group-control]:focus-visible]:ring-0 dark:bg-transparent";

// The calendar button fills the cell and shows the same content as the cell it replaces.
const editorClass =
  "h-9 w-full justify-start rounded-none border-0 bg-transparent px-3 font-normal shadow-none [&>svg]:hidden dark:bg-transparent";

/**
 * Picker shown while a select cell is edited: the same search box as the manager filter of
 * /filter/base (the box itself is the trigger, type to narrow the list), with no search box
 * inside the list. Milestone and feature can be created from it.
 */
function SelectEditor({
  task,
  config,
  draft,
  close,
}: {
  task: TaskDraft;
  config: SheetFieldConfig;
  draft: string;
  close: () => void;
}) {
  const sheet = useSheet();
  const reference = useTaskReference();
  const { field, title } = config;
  const value = getTaskFieldValue(task, field);
  // Closing after a pick or a "create" must not count as cancelling.
  const handled = useRef(false);

  return (
    <ComboboxFilter
      placeholder={`${title} for ${task.title || "task"}`}
      className={inputEditorClass}
      defaultOpen
      autoFocus
      // A character typed on the cell starts the search with it.
      defaultQuery={draft === getSheetText(task, field) ? undefined : draft}
      options={getSheetOptions(task.projectId, field, reference)}
      value={value || null}
      emptyMessage={`No ${title.toLowerCase()} found.`}
      footer={
        field === "milestone" || field === "feature" ? (
          <EditItemsButton kind={field} projectId={task.projectId} fullWidth />
        ) : undefined
      }
      onValueChange={(next) => {
        handled.current = true;
        // Person in charge is the one optional select, so it can be cleared.
        if ((next || field === "personInCharge") && (next ?? "") !== value) {
          const error = sheet.write(task.id, field, next ?? "");
          if (error) toast.add({ title: "Not saved", description: error });
        }
        close();
      }}
      onOpenChange={(open) => {
        if (!open && !handled.current) close();
      }}
      onCreate={
        field === "milestone" || field === "feature"
          ? (query) => {
              handled.current = true;
              sheet.create(task.id, field, query);
              close();
            }
          : undefined
      }
      createLabel={(query) => `Create ${field} “${query}”`}
    />
  );
}

/** Tag chips shown while the Tags cell is edited; every change is written at once. */
function TagsEditor({ task, close }: { task: TaskDraft; close: () => void }) {
  const sheet = useSheet();
  return (
    <TaskTagsPicker
      projectId={task.projectId}
      value={task.tags}
      className="min-h-9 w-full max-w-none rounded-none border-0 bg-transparent shadow-none dark:bg-transparent"
      placeholder={`Tags for ${task.title || "task"}`}
      defaultOpen
      autoFocus
      onChange={(next) => {
        const error = sheet.write(task.id, "tags", next.join(", "));
        if (error) toast.add({ title: "Not saved", description: error });
      }}
      onOpenChange={(open) => {
        if (!open) close();
      }}
    />
  );
}

/** Calendar shown while a date cell is edited. */
function DateEditor({
  task,
  config,
  close,
}: {
  task: TaskDraft;
  config: SheetFieldConfig;
  close: () => void;
}) {
  const sheet = useSheet();
  const { field, title } = config;
  const value = getTaskFieldValue(task, field);
  const handled = useRef(false);

  return (
    <FormDatePicker
      aria-label={`${title} for ${task.title || "task"}`}
      className={editorClass}
      clearable
      defaultOpen
      value={value}
      // Days before the start date cannot be the due date.
      minDate={field === "dueDate" ? task.startDate : undefined}
      fromYear={2025}
      toYear={2030}
      onValueChange={(next) => {
        handled.current = true;
        if (next !== value) {
          const error = sheet.write(task.id, field, next);
          if (error) toast.add({ title: "Not saved", description: error });
        }
        close();
      }}
      onOpenChange={(open) => {
        if (!open && !handled.current) close();
      }}
    />
  );
}

function SheetCell({
  task,
  config,
  column,
}: {
  task: TaskDraft;
  config: SheetFieldConfig;
  column: number;
}) {
  const sheet = useSheet();
  const { field, title, kind } = config;
  const display = cellDisplay(task, field);

  return (
    <DataGridCellEditor
      cell={{ row: sheet.rowOf.get(task.id) ?? -1, column }}
      label={`${title} for ${task.title || "task"}`}
      value={getSheetText(task, field)}
      renderEditor={
        kind === "select"
          ? ({ draft, close }) => (
              <SelectEditor
                task={task}
                config={config}
                draft={draft}
                close={close}
              />
            )
          : kind === "date"
            ? ({ close }) => (
                <DateEditor task={task} config={config} close={close} />
              )
            : kind === "multi"
              ? ({ close }) => <TagsEditor task={task} close={close} />
              : undefined
      }
    >
      {field === "title" && isDraftId(task.id) ? (
        <span className="flex min-w-0 flex-1 items-center gap-1">
          <span className="shrink-0 rounded-sm bg-amber-100 px-1 text-[0.625rem] font-semibold tracking-wide text-amber-800 uppercase dark:bg-amber-900/60 dark:text-amber-200">
            Draft
          </span>
          {display}
          <Button
            variant="destructive"
            size="icon-xs"
            tabIndex={-1}
            className="shrink-0 text-muted-foreground hover:text-destructive"
            aria-label={`Discard draft ${task.title || "task"}`}
            title="Discard draft"
            onClick={() => sheet.discard(task.id)}
          >
            <X />
          </Button>
        </span>
      ) : field === "title" ? (
        // Row drag handle and details button belong to the task, so they share its cell.
        <span className="flex min-w-0 flex-1 items-center gap-1">
          <DataGridRowDragHandle
            label={`Reorder ${task.title}`}
            className="-ms-1.5 me-1 h-6 w-3.5 min-w-0 px-0 text-muted-foreground/60 opacity-0 group-hover/row:opacity-100 hover:bg-transparent hover:text-foreground focus-visible:opacity-100 pointer-coarse:opacity-100 [&_svg:not([class*='size-'])]:size-3"
          />
          {display}
          <Button
            variant="ghost"
            size="icon-xs"
            tabIndex={-1}
            className="shrink-0 opacity-0 transition-opacity group-focus-within/row:opacity-100 group-hover/row:opacity-100 pointer-coarse:opacity-100 motion-reduce:transition-none"
            aria-label={`Open details of ${task.title}`}
            onClick={() => sheet.open(task.id)}
          >
            <PanelRight className="text-muted-foreground opacity-70" />
          </Button>
        </span>
      ) : (
        display
      )}
    </DataGridCellEditor>
  );
}

// Keep render functions stable so typing does not remount the active editor.
const columns: ColumnDef<DataGridFeatures, TaskDraft>[] = sheetFields.map(
  (config, column): ColumnDef<DataGridFeatures, TaskDraft> => ({
    id: config.field,
    header: () => <DataGridHeader title={config.title} />,
    enableSorting: false,
    cell: ({ row }) => (
      <SheetCell task={row.original} config={config} column={column} />
    ),
  }),
);

const tableWidth = sheetFields.reduce((total, item) => total + item.width, 0);

/**
 * "New task" row, like the last row of a Notion table: type a name and press
 * Enter to add a draft row, then fill its cells in the table; it is saved once
 * every required cell is filled. Rows copied from Excel or Google Sheets can be
 * pasted here to add one draft per line.
 */
function NewTaskRow({
  label = "New task",
  onAdd,
  onPasteRows,
}: {
  label?: string;
  /** Adds a draft named `title`. */
  onAdd: (title: string) => void;
  /** Adds one draft per pasted line; returns `false` when nothing was added. */
  onPasteRows: (text: string) => boolean;
}) {
  const [active, setActive] = useState(false);
  const [title, setTitle] = useState("");

  function submit() {
    const name = title.trim();
    if (!name) return;
    onAdd(name);
    setTitle("");
    setActive(false);
  }

  return (
    // Sticky, so the control stays in view while the table scrolls sideways.
    <div className="sticky start-0 flex h-9 w-fit items-center px-1">
      {active ? (
        <Input
          autoFocus
          aria-label={label}
          className="h-7 w-72 max-w-[70vw] border-0 bg-transparent px-2 shadow-none focus-visible:ring-0 dark:bg-transparent"
          placeholder="Task name, then Enter. Or paste rows from a spreadsheet"
          value={title}
          maxLength={500}
          onChange={(event) => setTitle(event.target.value)}
          onKeyDown={(event) => {
            if (event.nativeEvent.isComposing) return;
            if (event.key === "Enter") {
              event.preventDefault();
              submit();
            } else if (event.key === "Escape") {
              setTitle("");
              setActive(false);
            }
          }}
          onBlur={() => {
            if (!title.trim()) setActive(false);
          }}
          onPaste={(event) => {
            const text = event.clipboardData.getData("text/plain");
            // One cell is just text for the name; several cells or lines are rows.
            if (!/[\t\n]/.test(text.trim())) return;
            event.preventDefault();
            if (!onPasteRows(text)) return;
            setTitle("");
            setActive(false);
          }}
        />
      ) : (
        <Button
          variant="ghost"
          size="sm"
          className="gap-1.5 font-normal text-muted-foreground"
          onClick={() => setActive(true)}
        >
          <Plus />
          {label}
        </Button>
      )}
    </div>
  );
}

/** Undo and redo of cell edits, at the right of the status line under the table. */
function UndoRedo({
  canUndo,
  canRedo,
}: {
  canUndo: boolean;
  canRedo: boolean;
}) {
  const { editing, undo, redo } = useDataGridSheetEditing();
  return (
    <div className="flex items-center gap-2">
      <Button
        variant="outline"
        size="sm"
        disabled={!canUndo || Boolean(editing)}
        onClick={undo}
        title="Ctrl/⌘ Z"
      >
        <Undo2 />
        Undo
      </Button>
      <Button
        variant="outline"
        size="sm"
        disabled={!canRedo || Boolean(editing)}
        onClick={redo}
        title="Ctrl/⌘ Shift Z"
      >
        <Redo2 />
        Redo
      </Button>
    </div>
  );
}

function TaskGrid({
  rows,
  rowOf,
  rowGrouping,
  onReorder,
  emptyContent,
}: {
  rows: TaskDraft[];
  rowOf: Map<string, number>;
  rowGrouping?: {
    getKey: (task: TaskDraft) => string;
    isCollapsed: (key: string) => boolean;
    renderHeader: (context: { key: string; rows: TaskDraft[] }) => ReactNode;
    renderFooter: (context: { key: string; rows: TaskDraft[] }) => ReactNode;
  };
  onReorder: (activeId: string, overId: string) => void;
  /** Shown under the header instead of the empty message. */
  emptyContent?: ReactNode;
}) {
  const { getCellProps } = useDataGridSheetEditing();

  // The fill handle of the last column moves in from the edge, clear of the vertical scrollbar.
  // The table gets the page surface color: the pinned Task column is opaque, the other cells are not,
  // so without it they would show the (greyer) app body behind the table.
  return (
    // A size container, so the grid can take the height left in the card (`100cqh`).
    <div className="min-h-0 min-w-0 flex-1 [container-type:size] [&_[data-cell-content]]:min-h-9 [&_[data-cell-content]]:py-1 [&_[data-cell-editor]]:h-9! [&_table]:bg-background [&_td:last-child_button[aria-label^='Drag_to_fill']]:right-3 [&_th]:h-10">
      <DataGridClient
        columns={columns}
        data={rows}
        getRowId={(task) => task.id}
        pagination="none"
        defaultColumnPinning={{ start: ["title"], end: [] }}
        onRowReorder={onReorder}
        rowGrouping={rowGrouping}
        stickyHeader={true}
        // Minus the 2px border around the grid.
        scrollHeight="calc(100cqh - 2px)"
        compact={true}
        columnLines={true}
        showVisibilityToggle={false}
        showHeaderVisibilityToggle={false}
        emptyContent={emptyContent}
        emptyTitle="No tasks to display"
        emptyDescription="Change the search or the filters."
        tableProps={{
          role: "grid",
          "aria-label": "Tasks",
          "aria-multiselectable": true,
          style: { tableLayout: "fixed", width: "100%", minWidth: tableWidth },
        }}
        getHeaderProps={(id) => ({
          style: {
            width: sheetFields.find((item) => item.field === id)?.width,
          },
        })}
        getCellProps={({ row, columnId }) => {
          const column = sheetFields.findIndex(
            (item) => item.field === columnId,
          );
          const index = rowOf.get(row.id);
          if (column < 0 || index === undefined) return { role: "gridcell" };
          const kind = sheetFields[column]!.kind;
          const props = getCellProps(
            { row: index, column },
            `${sheetFields[column]!.title} for ${row.title || "task"}`,
            // Pickers open on a single click, like a dropdown in a form.
            { openOnClick: kind !== "text" },
          );
          return isDraftId(row.id)
            ? {
                ...props,
                className: cn(
                  "bg-amber-50/70 dark:bg-amber-950/25",
                  props.className,
                ),
              }
            : props;
        }}
      />
    </div>
  );
}

export function KanbanTable({
  board,
  onBoardChange,
  onOpen,
  onAddTasks,
  onDelete,
  filters,
  groupBy,
  drafts,
  onDraftsChange: setDrafts,
}: KanbanTableProps) {
  const [collapsed, setCollapsed] = useState<Set<string>>(() => new Set());
  const reference = useTaskReference();
  // The task the right-click menu asked to delete, until it is confirmed or cancelled.
  const [deleting, setDeleting] = useState<{
    id: string;
    title: string;
  } | null>(null);
  const [creating, setCreating] = useState<
    (NewItem & { taskId: string }) | null
  >(null);
  const [history, setHistory] = useState<{
    past: SheetEntry[][];
    future: SheetEntry[][];
  }>({ past: [], future: [] });
  // A draft to focus once it is on screen (its first empty required cell).
  const focusDraft = useRef<string | null>(null);
  const [previousGroup, setPreviousGroup] = useState(groupBy);
  if (groupBy !== previousGroup) {
    setPreviousGroup(groupBy);
    setCollapsed(new Set());
  }

  const tasks = flattenBoard(board);
  const visibleRows = tasks.filter((task) =>
    matchesTaskFilters(
      task,
      task.columnId,
      filters,
      getProjectName(task.projectId),
    ),
  );
  const projectDrafts = drafts.filter(
    (draft) => draft.projectId === filters.project,
  );
  const draftRows = projectDrafts.map(draftToRow);
  // Drafts come last, so in each group they sit right above its "New task" row.
  const allRows = [...visibleRows, ...draftRows];
  // Manual order first; the groups follow it, and each group keeps the manual order inside.
  const rows = groupBy ? sortByGroup(allRows, groupBy) : allRows;
  // The sheet covers the rows on screen: a range never reaches into a collapsed group.
  const sheetRows = groupBy
    ? rows.filter((task) => !collapsed.has(getTaskFieldValue(task, groupBy)))
    : rows;
  const rowOf = new Map(sheetRows.map((task, index) => [task.id, index]));

  /** Turns complete drafts into tasks, in order; the others stay drafts. */
  function saveDrafts(list: SheetDraft[]) {
    const ready = list.flatMap((draft) => {
      const item = draftToTask(draft);
      return item ? [{ id: draft.id, item }] : [];
    });
    if (!ready.length) return;
    const ids = new Set(ready.map(({ id }) => id));
    setDrafts((current) => current.filter((draft) => !ids.has(draft.id)));
    onAddTasks(ready.map(({ item }) => item));
  }

  /**
   * Writes edits to drafts and tasks; task edits are recorded for undo. All or nothing:
   * returns the reason when one value is rejected.
   */
  function writeEdits(
    edits: { id: string; field: SheetField; text: string }[],
  ) {
    const changedDrafts = new Map<string, SheetDraft>();
    for (const edit of edits.filter(({ id }) => isDraftId(id))) {
      const draft =
        changedDrafts.get(edit.id) ??
        drafts.find((item) => item.id === edit.id);
      if (!draft) continue;
      const result = applyDraftEdits(draft, [edit], reference);
      if ("error" in result) return result.error;
      changedDrafts.set(edit.id, result.draft);
    }
    const taskEdits = edits.filter(({ id }) => !isDraftId(id));
    const result = taskEdits.length
      ? applySheetEdits(tasks, taskEdits, reference)
      : null;
    if (result && "error" in result) return result.error;
    if (result?.entries.length) {
      onBoardChange(boardFromTasks(result.tasks));
      setHistory(({ past }) => ({
        past: [...past, result.entries].slice(-HISTORY_LIMIT),
        future: [],
      }));
    }
    if (changedDrafts.size) {
      setDrafts((current) =>
        current.map((draft) => changedDrafts.get(draft.id) ?? draft),
      );
      saveDrafts([...changedDrafts.values()]);
    }
    return undefined;
  }

  /** Adds drafts to the table; complete ones are saved right away. */
  function addDrafts(next: SheetDraft[]) {
    setDrafts((current) => [...current, ...next]);
    const incomplete = next.find((draft) => !draftToTask(draft));
    focusDraft.current = incomplete?.id ?? null;
    saveDrafts(next);
  }

  // Put the cursor on the first empty required cell of a new draft, ready to fill.
  useEffect(() => {
    const id = focusDraft.current;
    if (!id) return;
    const row = rowOf.get(id);
    const draft = drafts.find((item) => item.id === id);
    if (row === undefined || !draft) return;
    focusDraft.current = null;
    const field = missingDraftFields(draft)[0];
    const column = sheetFields.findIndex((item) => item.field === field);
    document
      .querySelector<HTMLElement>(
        `[data-edit-cell="${row}:${Math.max(0, column)}"]`,
      )
      ?.focus();
  });

  function applyCells(changes: CellChange[]) {
    return writeEdits(
      changes.flatMap(({ row, column, value }) => {
        const task = sheetRows[row];
        const config = sheetFields[column];
        return task && config
          ? [{ id: task.id, field: config.field, text: value }]
          : [];
      }),
    );
  }

  const getValue = ({ row, column }: CellPosition) => {
    const task = sheetRows[row];
    const config = sheetFields[column];
    return task && config ? getSheetText(task, config.field) : "";
  };

  function undo() {
    const entries = history.past.at(-1);
    if (!entries) return;
    onBoardChange(
      boardFromTasks(restoreSheetEntries(tasks, entries, "before")),
    );
    setHistory(({ past, future }) => ({
      past: past.slice(0, -1),
      future: [...future, entries],
    }));
  }

  function redo() {
    const entries = history.future.at(-1);
    if (!entries) return;
    onBoardChange(boardFromTasks(restoreSheetEntries(tasks, entries, "after")));
    setHistory(({ past, future }) => ({
      past: [...past, entries],
      future: future.slice(0, -1),
    }));
  }

  /** Values a task added to a group starts with: the group itself. */
  const groupBase = (key: string | null) =>
    groupBy && key !== null ? { [groupBy]: key } : {};

  const newTaskRow = (key: string | null) => (
    <NewTaskRow
      onAdd={(title) =>
        addDrafts([
          newSheetDraft(filters.project, { ...groupBase(key), title }),
        ])
      }
      // Milestones, features, and tags the project lacks are created only once every row is
      // valid, so a rejected paste leaves nothing behind.
      onPasteRows={(text) => {
        const projectId = filters.project;
        const result = createSheetDraftsFromText(
          projectId,
          text,
          groupBase(key),
          reference,
        );
        if ("error" in result) {
          toast.add({ title: "Rows not added", description: result.error });
          return false;
        }
        const { drafts: added, newMilestones, newFeatures, newTags } = result;
        for (const name of newMilestones)
          reference.addItem("milestone", projectId, name);
        for (const name of newFeatures)
          reference.addItem("feature", projectId, name);
        for (const name of newTags) reference.addTag(projectId, name);
        addDrafts(added);
        const open = added.filter((draft) => !draftToTask(draft)).length;
        const created = [
          ["milestones", newMilestones.length],
          ["features", newFeatures.length],
          ["tags", newTags.length],
        ].flatMap(([label, count]) => (count ? `${label} (${count})` : []));
        toast.add({
          title: `${added.length} ${added.length === 1 ? "row" : "rows"} added`,
          description: [
            created.length ? `New ${created.join(", ")}.` : "",
            open
              ? `${open} still need required cells; they become tasks once complete.`
              : "",
          ]
            .filter(Boolean)
            .join(" "),
        });
        return true;
      }}
    />
  );

  const creatingTask = creating
    ? allRows.find((task) => task.id === creating.taskId)
    : undefined;

  function toggleGroup(key: string) {
    setCollapsed((current) => {
      const next = new Set(current);
      if (next.has(key)) next.delete(key);
      else next.add(key);
      return next;
    });
  }

  /**
   * The row next to `task` in the manual order, among the saved rows on screen that share its
   * group (`delta` -1 = the one above, 1 = the one below).
   */
  function neighbour(task: TaskDraft, delta: -1 | 1) {
    const key = groupBy ? getTaskFieldValue(task, groupBy) : null;
    const list = rows.filter(
      (row) =>
        !isDraftId(row.id) &&
        (!groupBy || getTaskFieldValue(row, groupBy) === key),
    );
    return list[list.findIndex((row) => row.id === task.id) + delta];
  }

  /** Moves a row one place up or down inside its group; the new order is saved with the board. */
  function moveRow(task: TaskDraft, delta: -1 | 1) {
    const target = neighbour(task, delta);
    if (!target) return;
    onBoardChange(
      boardFromTasks(
        placeTask(
          tasks,
          task.id,
          delta < 0 ? { beforeId: target.id } : { afterId: target.id },
        ),
      ),
    );
  }

  /** Moves a row; dropped on a row of another group, it takes that group's value. */
  function reorder(activeId: string, overId: string) {
    const active = tasks.find((task) => task.id === activeId);
    const over = tasks.find((task) => task.id === overId);
    if (!active || !over || active.id === over.id) return;
    let next = tasks;
    if (groupBy) {
      const target = getTaskFieldValue(over, groupBy);
      if (getTaskFieldValue(active, groupBy) !== target)
        next = updateTaskDraft(next, activeId, groupBy, target);
    }
    // Dragging down puts the row after the one it lands on, dragging up before it.
    const movingDown =
      tasks.findIndex((task) => task.id === activeId) <
      tasks.findIndex((task) => task.id === overId);
    next = placeTask(
      next,
      activeId,
      movingDown ? { afterId: overId } : { beforeId: overId },
    );
    onBoardChange(boardFromTasks(next));
  }

  return (
    <SheetContext.Provider
      value={{
        rowOf,
        write: (id, field, text) => writeEdits([{ id, field, text }]),
        open: onOpen,
        discard: (draftId) =>
          setDrafts((current) =>
            current.filter((draft) => draft.id !== draftId),
          ),
        create: (taskId, kind, query) => setCreating({ taskId, kind, query }),
      }}
    >
      <DataGridSheetEditing
        className="min-h-0 flex-1"
        viewKey={sheetRows.map((task) => task.id).join(",")}
        rowCount={sheetRows.length}
        columnCount={sheetFields.length}
        getValue={getValue}
        onApply={applyCells}
        onUndo={undo}
        onRedo={redo}
        contextMenu="row"
        rowMenu={(cell) => {
          const task = sheetRows[cell.row];
          if (!task) return null;
          const draft = isDraftId(task.id);
          return (
            <>
              {!draft && (
                <ContextMenuGroup>
                  <ContextMenuItem
                    disabled={!neighbour(task, -1)}
                    onClick={() => moveRow(task, -1)}
                  >
                    <ArrowUp />
                    Move up
                  </ContextMenuItem>
                  <ContextMenuItem
                    disabled={!neighbour(task, 1)}
                    onClick={() => moveRow(task, 1)}
                  >
                    <ArrowDown />
                    Move down
                  </ContextMenuItem>
                </ContextMenuGroup>
              )}
              {!draft && <ContextMenuSeparator />}
              <ContextMenuGroup>
                <ContextMenuItem
                  variant="destructive"
                  onClick={() =>
                    // A draft is only in this browser, so it goes without asking.
                    draft
                      ? setDrafts((current) =>
                          current.filter((item) => item.id !== task.id),
                        )
                      : setDeleting({ id: task.id, title: task.title })
                  }
                >
                  <Trash2 />
                  Delete
                </ContextMenuItem>
              </ContextMenuGroup>
            </>
          );
        }}
        footer={
          <UndoRedo
            canUndo={history.past.length > 0}
            canRedo={history.future.length > 0}
          />
        }
      >
        <TaskGrid
          rows={rows}
          rowOf={rowOf}
          onReorder={reorder}
          emptyContent={newTaskRow(null)}
          rowGrouping={
            groupBy
              ? {
                  getKey: (task) => getTaskFieldValue(task, groupBy),
                  isCollapsed: (key) => collapsed.has(key),
                  renderFooter: ({ key }) => newTaskRow(key),
                  renderHeader: ({ key, rows: groupRows }) => (
                    <div className={cn("py-1.5", groupToneClass(groupBy, key))}>
                      {/* Sticky, so the label stays in view while the table scrolls sideways. The
                          padding sits inside it so it starts exactly at the sticky edge and never shifts. */}
                      <div className="sticky start-0 w-fit px-2">
                        <Button
                          variant="ghost"
                          size="sm"
                          className="gap-2 text-inherit"
                          aria-label={`${collapsed.has(key) ? "Expand" : "Collapse"} ${groupLabel(groupBy, key)}`}
                          aria-expanded={!collapsed.has(key)}
                          onClick={() => toggleGroup(key)}
                        >
                          <ChevronRight
                            className={cn(
                              "size-4 transition-transform motion-reduce:transition-none",
                              !collapsed.has(key) && "rotate-90",
                            )}
                          />
                          <span className="font-semibold">
                            {groupLabel(groupBy, key)}
                          </span>
                          <Badge
                            variant="outline"
                            className="border-current/20 bg-background/50 text-inherit"
                          >
                            {groupRows.length}
                          </Badge>
                        </Button>
                      </div>
                    </div>
                  ),
                }
              : undefined
          }
        />
        {/* Without groups the "New task" row sits right under the table; with no rows it is
            inside it (`emptyContent`). */}
        {!groupBy && rows.length > 0 && (
          <div className="-mt-3 rounded-b-md border border-t-0 bg-background">
            {newTaskRow(null)}
          </div>
        )}
      </DataGridSheetEditing>
      <AlertDialog
        open={deleting !== null}
        onOpenChange={(open) => !open && setDeleting(null)}
      >
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Delete task?</AlertDialogTitle>
            <AlertDialogDescription>
              Task “{deleting?.title}” and its to-do list will be deleted. This
              action cannot be undone.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction
              variant="destructive"
              onClick={() => {
                if (deleting) onDelete(deleting.id);
                setDeleting(null);
              }}
            >
              Delete task
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
      <ItemCreateDialog
        item={creating}
        projectId={creatingTask?.projectId ?? ""}
        onClose={() => setCreating(null)}
        onCreated={(kind, name) => {
          if (!creatingTask) return;
          const error = writeEdits([
            { id: creatingTask.id, field: kind, text: name },
          ]);
          if (error) toast.add({ title: "Not saved", description: error });
        }}
      />
    </SheetContext.Provider>
  );
}
