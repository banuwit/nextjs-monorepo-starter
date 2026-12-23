"use client";

import * as React from "react";

import {
  closestCorners,
  DndContext,
  type DragEndEvent,
  type DragOverEvent,
  DragOverlay,
  type DragStartEvent,
  MouseSensor,
  TouchSensor,
  useSensor,
  useSensors,
} from "@dnd-kit/core";
import { arrayMove } from "@dnd-kit/sortable";
import {
  CalendarDaysIcon,
  ChartGanttIcon,
  ChevronLeftIcon,
  ChevronRightIcon,
  KanbanIcon,
  ListChecksIcon,
  PlusIcon,
  Table2Icon,
} from "lucide-react";

import { AppBody } from "@/components/app-body";
import { PageHeading } from "@/components/page-heading";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { useFillToSidebar } from "@/hooks/use-fill-to-sidebar";
import { cn } from "@/lib/utils";
import { DataGridMoreFiltersToggle } from "@/components/data-grid/data-grid-toolbar-filters";
import { SearchFilter } from "@/components/filter/search-filter";
import { SelectFilter } from "@/components/filter/select-filter";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { projectStorageKey, withStoredMembers } from "@/mocks/project-members";
import { initialTasks } from "@/mocks/task.mock";

import { TaskDetailSheet } from "./task-detail-sheet";
import { TaskFormDialog, type TaskInitialValues } from "./task-form-dialog";
import { TaskReferenceProvider } from "./task-reference";
import { ItemEditorContext, TaskItemsEditor } from "./task-items-editor";
import { TagEditorContext } from "./task-tags";
import { TaskTagsEditor } from "./task-tags-editor";
import { selectTasks, mergeVisibleBoard } from "../utils/task-board-operations";

import { KanbanColumn } from "./kanban-column";
import dynamic from "next/dynamic";
import { KanbanTable } from "./kanban-table";
import { TaskCard } from "./task-card";
import type {
  BoardState,
  ColumnId,
  ProjectItemKind,
  Task,
} from "../types/task";
import { KanbanGroupBoard } from "./kanban-group-board";
import { TaskFilterBar } from "./task-filter-bar";
import {
  activeFilterCount,
  readTaskFilters,
  taskFilterParams,
  UNASSIGNED_PERSON,
  type TaskFilters,
} from "../utils/task-filters";
import {
  columnIds,
  columns,
  getFeatureOptions,
  getMemberOptions,
  getMilestoneOptions,
  getProjectName,
  getTagOptions,
  scopeOptions,
  setTaskProjects,
  statusOptions,
} from "../utils/task-options";
import {
  kanbanTabs,
  readTaskView,
  taskViewParams,
  taskViews,
} from "../utils/task-view-url";
import { oneOf } from "@/utils/url-params";
import { useUrlState } from "@/hooks/use-url-state";
import { useUnsavedChanges } from "@/hooks/use-unsaved-changes";
import type { SheetDraft } from "../utils/task-sheet";
import { useTaskBoard } from "../hooks/use-task-board";
import {
  getTaskFieldValue,
  groupOptions,
  isGroupField,
  updateTaskDraft,
} from "../utils/task-table";
import {
  boardFromTasks,
  findColumnId,
  findTask,
  flattenBoard,
  placeTask,
  type Placement,
} from "../utils/task-board";

const KanbanGantt = dynamic(
  () => import("./kanban-gantt").then((module) => module.KanbanGantt),
  {
    ssr: false,
    loading: () => (
      <p
        role="status"
        className="px-(--card-spacing) pb-(--card-spacing) text-sm text-muted-foreground"
      >
        Loading Gantt…
      </p>
    ),
  },
);

const KanbanCalendar = dynamic(
  () => import("./kanban-calendar").then((module) => module.KanbanCalendar),
  {
    ssr: false,
    loading: () => (
      <p
        role="status"
        className="px-(--card-spacing) pb-(--card-spacing) text-sm text-muted-foreground"
      >
        Loading calendar…
      </p>
    ),
  },
);

/** Tasks of one project, as a table, a board, a Gantt chart, and a milestone calendar. */
export function Kanban({ project }: { project: string }) {
  const stored = React.useSyncExternalStore(
    noSubscription,
    readStoredProjects,
    () => null,
  );
  // The server cannot read the stored members, so the board starts anew once they are known.
  return <Board key={stored ? "stored" : "sample"} {...{ project, stored }} />;
}

/** Read once per opened board: a change in another tab must not reset the tasks here. */
const noSubscription = () => () => {};
function readStoredProjects() {
  try {
    return localStorage.getItem(projectStorageKey);
  } catch {
    return null;
  }
}

function Board({
  project,
  stored,
}: {
  project: string;
  stored: string | null;
}) {
  // Fills the option lists before the children render, once per opened board.
  React.useState(() => setTaskProjects(withStoredMembers(stored)));
  return (
    <TaskReferenceProvider>
      <KanbanContent project={project} />
    </TaskReferenceProvider>
  );
}

function KanbanContent({ project }: { project: string }) {
  const { board, setBoard, addTasks, removeTask, applyNameChange } =
    useTaskBoard(initialTasks);
  // Incomplete rows of the table; kept here so they survive a change of view.
  const [drafts, setDrafts] = React.useState<SheetDraft[]>([]);
  useUnsavedChanges(drafts.length > 0);
  // Project whose tags are open in the tag editor.
  const [tagEditorProject, setTagEditorProject] = React.useState<string | null>(
    null,
  );
  // Feature or milestone list open in its editor.
  const [itemEditor, setItemEditor] = React.useState<{
    kind: ProjectItemKind;
    projectId: string;
  } | null>(null);

  const [filterState, setFilterState] = useUrlState({
    parse: (params) =>
      readTaskFilters(params, {
        milestones: getMilestoneOptions(project),
        scopes: scopeOptions,
        features: getFeatureOptions(project),
        people: [{ value: UNASSIGNED_PERSON }, ...getMemberOptions(project)],
        statuses: statusOptions,
        tags: getTagOptions(project),
      }),
    format: taskFilterParams,
  });
  // The search text lives in the filters; `query` is only the starting text of the search box.
  const query = filterState.query;
  const setQuery = (value: string) =>
    setFilterState({ ...filterState, query: value });
  const filters: TaskFilters = { ...filterState, project };
  // Same pattern as the Data Grid toolbar (`toolbar.more`): the filter row hides behind a button
  // left of the search box, which keeps the count of applied filters; it starts open when some
  // filter is already applied.
  const filtersId = React.useId();
  const appliedFilters = activeFilterCount(filters);
  const [filtersOpen, setFiltersOpen] = React.useState(appliedFilters > 0);
  const projectName = getProjectName(project);
  // In the address (`?task=<id>`), so the open task can be linked to and survives a reload.
  const [detailId, setDetailId] = useUrlState({
    parse: (params) => params.get("task"),
    format: (task: string | null) => ({ task }),
  });
  const [viewState, setViewState] = useUrlState({
    parse: readTaskView,
    format: taskViewParams,
  });
  const { tab, taskView, groupBy } = viewState;
  const [addTo, setAddTo] = React.useState<ColumnId>("not-started");
  const [addOpen, setAddOpen] = React.useState(false);
  const [addInitial, setAddInitial] = React.useState<TaskInitialValues>();
  const selected = selectTasks(board, filters);
  const visibleBoard = Object.fromEntries(
    columnIds.map((id) => [
      id,
      selected.filter((item) => item.columnId === id).map((item) => item.task),
    ]),
  ) as BoardState;

  function openAdd(columnId: ColumnId, initial?: TaskInitialValues) {
    setAddTo(columnId);
    setAddInitial(initial);
    setAddOpen(true);
  }

  function updateTask(taskId: string, patch: Partial<Task>) {
    setBoard(
      (current) =>
        Object.fromEntries(
          columnIds.map((id) => [
            id,
            current[id].map((task) =>
              task.id === taskId ? { ...task, ...patch } : task,
            ),
          ]),
        ) as BoardState,
    );
  }

  /** Moves a task to another status, keeping its place among the others. */
  function moveTaskToStatus(taskId: string, columnId: ColumnId) {
    setBoard((current) =>
      boardFromTasks(
        updateTaskDraft(flattenBoard(current), taskId, "columnId", columnId),
      ),
    );
  }

  const detailColumnId = detailId ? findColumnId(board, detailId) : undefined;
  const foundTask = detailId ? findTask(board, detailId) : undefined;
  // The board holds the tasks of every project; an address may name one of another project.
  const detailTask = foundTask?.projectId === project ? foundTask : undefined;

  /**
   * Gives a task a group value (grouped board or Gantt section) and places it in the one manual
   * order next to `placement`.
   */
  function moveToGroup(taskId: string, value: string, placement: Placement) {
    setBoard((current) => {
      const tasks = flattenBoard(current);
      const task = tasks.find((item) => item.id === taskId);
      const changed =
        task && getTaskFieldValue(task, groupBy) !== value
          ? updateTaskDraft(tasks, taskId, groupBy, value)
          : tasks;
      return boardFromTasks(placeTask(changed, taskId, placement));
    });
  }

  function updateVisibleBoard(updated: BoardState) {
    setBoard((current) => mergeVisibleBoard(current, visibleBoard, updated));
  }

  const columnOrder: ColumnId[] = columnIds;
  // What is on screen: one of the three task views, or the Calendar tab.
  const view = tab === "task" ? taskView : tab;

  // Table, board, and Gantt: the card ends where the sidebar ends.
  const { ref: cardRef, className: fillClass } = useFillToSidebar(
    tab === "task",
  );
  const [activeTask, setActiveTask] = React.useState<Task | null>(null);
  const boardBeforeDrag = React.useRef<BoardState>(board);
  const boardRef = React.useRef<HTMLDivElement>(null);
  // The board's scrollbar is hidden, so these say whether more columns sit
  // off screen and drive the scroll buttons in the toolbar.
  const [boardEdges, setBoardEdges] = React.useState({
    left: false,
    right: false,
  });

  function readBoardEdges() {
    const element = boardRef.current;
    if (!element) return;
    const left = element.scrollLeft > 1;
    const right =
      element.scrollLeft + element.clientWidth < element.scrollWidth - 1;
    setBoardEdges((current) =>
      current.left === left && current.right === right
        ? current
        : { left, right },
    );
  }

  function scrollBoard(direction: -1 | 1) {
    const element = boardRef.current;
    if (!element) return;
    const reduce = window.matchMedia(
      "(prefers-reduced-motion: reduce)",
    ).matches;
    element.scrollBy({
      left: direction * element.clientWidth * 0.8,
      behavior: reduce ? "auto" : "smooth",
    });
  }

  // Watch whether more columns sit off screen, for the scroll buttons.
  React.useEffect(() => {
    const element = boardRef.current;
    if (view !== "board" || !element) return;
    // Fires once on observe and again when the board or the columns change size.
    const edges = new ResizeObserver(readBoardEdges);
    edges.observe(element);
    if (element.firstElementChild) edges.observe(element.firstElementChild);
    return () => edges.disconnect();
  }, [view, groupBy]);
  const orderedColumns = columnOrder.flatMap(
    (columnId) => columns.find((column) => column.id === columnId) ?? [],
  );

  const sensors = useSensors(
    // Mouse and touch apart: a finger may scroll a column, and only a long
    // press (TouchSensor delay) picks a card up.
    useSensor(MouseSensor, { activationConstraint: { distance: 6 } }),
    useSensor(TouchSensor, {
      activationConstraint: { delay: 250, tolerance: 5 },
    }),
  );

  function handleDragStart(event: DragStartEvent) {
    boardBeforeDrag.current = board;
    const task = findTask(board, String(event.active.id));
    setActiveTask(task ?? null);
  }

  function handleDragCancel() {
    setBoard(boardBeforeDrag.current);
    setActiveTask(null);
  }

  function handleDragOver(event: DragOverEvent) {
    const { active, over } = event;
    if (!over) return;

    const activeId = String(active.id);
    const overId = String(over.id);

    setBoard((currentBoard) => {
      const activeColId = findColumnId(currentBoard, activeId);
      const overColId = findColumnId(currentBoard, overId);

      if (!activeColId || !overColId || activeColId === overColId)
        return currentBoard;

      const activeItems = currentBoard[activeColId];
      const overItems = currentBoard[overColId];
      const activeIndex = activeItems.findIndex((task) => task.id === activeId);
      if (activeIndex === -1) return currentBoard;

      const overIndex = overItems.findIndex((task) => task.id === overId);
      const nextIndex = overIndex >= 0 ? overIndex : overItems.length;
      const activeItem = activeItems[activeIndex];
      if (!activeItem) return currentBoard;

      return {
        ...currentBoard,
        [activeColId]: activeItems.filter((task) => task.id !== activeId),
        [overColId]: [
          ...overItems.slice(0, nextIndex),
          activeItem,
          ...overItems.slice(nextIndex),
        ],
      };
    });
  }

  function handleDragEnd(event: DragEndEvent) {
    const { active, over } = event;
    const snapshot = boardBeforeDrag.current;
    setActiveTask(null);

    if (!over) {
      setBoard(snapshot);
      return;
    }

    const activeId = String(active.id);
    const overId = String(over.id);

    setBoard((currentBoard) => {
      const activeColumnId = findColumnId(currentBoard, activeId);
      const overColumnId = findColumnId(currentBoard, overId);
      if (!activeColumnId || !overColumnId || activeColumnId !== overColumnId)
        return currentBoard;

      const columnTasks = currentBoard[activeColumnId];
      const activeIndex = columnTasks.findIndex((task) => task.id === activeId);
      const overIndex = columnTasks.findIndex((task) => task.id === overId);
      if (activeIndex === -1 || overIndex === -1 || activeIndex === overIndex)
        return currentBoard;

      return {
        ...currentBoard,
        [activeColumnId]: arrayMove(columnTasks, activeIndex, overIndex),
      };
    });
  }

  return (
    <TagEditorContext.Provider value={setTagEditorProject}>
      <ItemEditorContext.Provider
        value={(kind, projectId) => setItemEditor({ kind, projectId })}
      >
        <AppBody>
          <PageHeading
            title={projectName}
            currentPage={projectName}
            backHref="/task"
          >
            <Button onClick={() => openAdd("not-started")}>
              <PlusIcon data-icon="inline-start" />
              Add task
            </Button>
          </PageHeading>
          {/* Line tabs above the card: Task (with its Table / Board / Gantt switch in the toolbar)
              and Calendar. */}
          <Tabs
            value={tab}
            onValueChange={(next) =>
              setViewState({
                ...viewState,
                tab: oneOf(next, kanbanTabs) ?? tab,
              })
            }
          >
            {/* The line runs the whole content width; the active tab underline sits on it. */}
            <div className="w-full border-b">
              <TabsList variant="line" aria-label="Board sections">
                <TabsTrigger
                  value="task"
                  className="data-active:text-primary-text after:bg-primary dark:data-active:text-primary-text"
                >
                  <ListChecksIcon data-icon="inline-start" />
                  Task
                </TabsTrigger>
                <TabsTrigger
                  value="calendar"
                  className="data-active:text-primary-text after:bg-primary dark:data-active:text-primary-text"
                >
                  <CalendarDaysIcon data-icon="inline-start" />
                  Calendar
                </TabsTrigger>
              </TabsList>
            </div>
          </Tabs>
          {/* One card: the toolbar (search, view switch, group by pushed to the right, filters) on
              top and the chosen view below it. */}
          <Card ref={cardRef} className={cn("min-w-0 gap-0 py-0", fillClass)}>
            <div className="flex shrink-0 flex-wrap items-center gap-2 px-(--card-spacing) pt-(--card-spacing) pb-3">
              <DataGridMoreFiltersToggle
                open={filtersOpen}
                onToggle={() => setFiltersOpen((open) => !open)}
                activeCount={appliedFilters}
                controlsId={filtersId}
              />
              <SearchFilter
                placeholder="Search tasks…"
                defaultValue={query}
                onValueChange={setQuery}
              />
              {/* Only the switch: the views render below, outside the tabs. */}
              {tab === "task" ? (
                <Tabs
                  value={taskView}
                  onValueChange={(next) =>
                    setViewState({
                      ...viewState,
                      taskView: oneOf(next, taskViews) ?? taskView,
                    })
                  }
                >
                  <TabsList aria-label="Task view">
                    <TabsTrigger value="table" className="px-3">
                      <Table2Icon data-icon="inline-start" />
                      Table
                    </TabsTrigger>
                    <TabsTrigger value="board" className="px-3">
                      <KanbanIcon data-icon="inline-start" />
                      Board
                    </TabsTrigger>
                    <TabsTrigger value="gantt" className="px-3">
                      <ChartGanttIcon data-icon="inline-start" />
                      Gantt
                    </TabsTrigger>
                  </TabsList>
                </Tabs>
              ) : null}
              <div className="flex-1" />
              {/* The calendar does not group: tasks sit on their dates. */}
              {view !== "calendar" ? (
                <SelectFilter
                  placeholder="Group by"
                  options={groupOptions}
                  value={groupBy}
                  clearable={false}
                  onValueChange={(value) => {
                    if (isGroupField(value))
                      setViewState({ ...viewState, groupBy: value });
                  }}
                />
              ) : null}
              {filtersOpen ? (
                <TaskFilterBar
                  id={filtersId}
                  filters={filters}
                  onChange={({ project: _project, ...next }) =>
                    setFilterState(next)
                  }
                />
              ) : null}
            </div>

            {view === "board" ? (
              <div className="relative flex min-h-0 min-w-0 flex-1 flex-col px-(--card-spacing) pb-(--card-spacing)">
                {/* Floating, so they take no toolbar space; shown only while more
              columns sit off screen on that side. Touch users swipe instead. */}
                {boardEdges.left ? (
                  <Button
                    variant="outline"
                    size="icon"
                    className="absolute top-1/2 left-2 z-10 -mt-4 rounded-full transition-none active:translate-y-0 bg-background shadow-md pointer-coarse:hidden"
                    aria-label="Scroll to previous columns"
                    onClick={() => scrollBoard(-1)}
                  >
                    <ChevronLeftIcon />
                  </Button>
                ) : null}
                {boardEdges.right ? (
                  <Button
                    variant="outline"
                    size="icon"
                    className="absolute top-1/2 right-2 z-10 -mt-4 rounded-full transition-none active:translate-y-0 bg-background shadow-md pointer-coarse:hidden"
                    aria-label="Scroll to next columns"
                    onClick={() => scrollBoard(1)}
                  >
                    <ChevronRightIcon />
                  </Button>
                ) : null}
                <div
                  ref={boardRef}
                  onScroll={readBoardEdges}
                  // `relative` makes the board the containing block of absolutely
                  // positioned content inside the cards (e.g. `sr-only` text). Without
                  // it that content sits outside the scroller, is not clipped, and
                  // stretches the whole page sideways.
                  className="relative flex min-h-0 min-w-0 flex-1 flex-col overflow-x-auto overflow-y-hidden [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
                >
                  {groupBy !== "columnId" ? (
                    <KanbanGroupBoard
                      project={project}
                      tasks={flattenBoard(visibleBoard)}
                      groupBy={groupBy}
                      onMove={moveToGroup}
                      onOpen={setDetailId}
                      onAdd={(value) =>
                        openAdd("not-started", { [groupBy]: value })
                      }
                    />
                  ) : (
                    <DndContext
                      id="kanban-board"
                      sensors={sensors}
                      collisionDetection={closestCorners}
                      onDragStart={handleDragStart}
                      onDragOver={handleDragOver}
                      onDragEnd={handleDragEnd}
                      onDragCancel={handleDragCancel}
                    >
                      <div
                        className="grid min-h-0 min-w-full flex-1 gap-4"
                        style={{
                          gridTemplateColumns: `repeat(${orderedColumns.length}, minmax(18rem, 1fr))`,
                        }}
                      >
                        {orderedColumns.map((column) => (
                          <KanbanColumn
                            key={column.id}
                            column={column}
                            tasks={visibleBoard[column.id]}
                            onAdd={openAdd}
                            onOpen={setDetailId}
                          />
                        ))}
                      </div>
                      <DragOverlay dropAnimation={null}>
                        {activeTask ? (
                          <TaskCard
                            task={activeTask}
                            columnId={
                              columnOrder.find((id) =>
                                board[id].some(
                                  (task) => task.id === activeTask.id,
                                ),
                              ) ?? "not-started"
                            }
                            isOverlay
                          />
                        ) : null}
                      </DragOverlay>
                    </DndContext>
                  )}
                </div>
              </div>
            ) : null}

            {view === "table" ? (
              <div className="flex min-h-0 min-w-0 flex-1 flex-col px-(--card-spacing) pb-(--card-spacing)">
                <KanbanTable
                  board={board}
                  onBoardChange={setBoard}
                  onOpen={setDetailId}
                  onAddTasks={addTasks}
                  onDelete={removeTask}
                  groupBy={groupBy}
                  filters={filters}
                  drafts={drafts}
                  onDraftsChange={setDrafts}
                />
              </div>
            ) : null}

            {view === "gantt" ? (
              <KanbanGantt
                board={visibleBoard}
                columnOrder={columnOrder}
                onBoardChange={updateVisibleBoard}
                onOpen={setDetailId}
                onTitleChange={(taskId, title) => updateTask(taskId, { title })}
                onMoveTask={moveToGroup}
                groupBy={groupBy}
              />
            ) : null}

            {view === "calendar" ? (
              <KanbanCalendar board={visibleBoard} columnOrder={columnOrder} />
            ) : null}
          </Card>
          <TaskDetailSheet
            task={detailTask ?? null}
            columnId={detailColumnId ?? null}
            onOpenChange={(open) => {
              if (!open) setDetailId(null);
            }}
            onChange={updateTask}
            onStatusChange={moveTaskToStatus}
            onDelete={removeTask}
          />
          <TaskFormDialog
            open={addOpen}
            columnId={addTo}
            projectId={project}
            initial={addInitial}
            onOpenChange={setAddOpen}
            onCreate={(task, column) => addTasks([{ task, column }])}
          />
          <TaskItemsEditor
            target={itemEditor}
            onOpenChange={(open) => !open && setItemEditor(null)}
            onRenamed={(kind, projectId, from, to) =>
              applyNameChange(projectId, kind, from, to)
            }
            countTasks={(kind, projectId, name) =>
              flattenBoard(board).filter(
                (task) => task.projectId === projectId && task[kind] === name,
              ).length
            }
          />
          <TaskTagsEditor
            projectId={tagEditorProject}
            onOpenChange={(open) => !open && setTagEditorProject(null)}
            onRenamed={(projectId, from, to) =>
              applyNameChange(projectId, "tags", from, to)
            }
            onDeleted={(projectId, name) =>
              applyNameChange(projectId, "tags", name, null)
            }
          />
        </AppBody>
      </ItemEditorContext.Provider>
    </TagEditorContext.Provider>
  );
}
