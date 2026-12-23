import { isSchedulable } from "@/components/calendar/schedule-events";

/** The few task fields a milestone summary needs; `Task` fits, and so do plain fixtures in tests. */
export type MilestoneTask = {
  milestone: string;
  feature: string;
  startDate: string;
  dueDate: string;
  /** Board column the task sits in. */
  columnId: string;
};

export type FeatureProgress = {
  /** `""` for tasks that have no feature. */
  name: string;
  /** Tasks that count toward progress (cancelled ones do not). */
  total: number;
  done: number;
};

export type MilestoneGroup = {
  /** `""` for tasks that have no milestone. */
  name: string;
  /** Earliest start and latest due date of the milestone's dated tasks, `yyyy-MM-dd`. */
  start: string;
  end: string;
  total: number;
  done: number;
  features: FeatureProgress[];
  /** Past its end date with open tasks left. */
  overdue: boolean;
};

const DONE = "done";
const CANCELLED = "cancel";

/**
 * Groups tasks by milestone for the calendar. A milestone spans from its earliest task start to
 * its latest task due date; progress is finished ÷ all tasks, cancelled tasks left out. Tasks
 * without valid dates still count toward progress but not toward the span; a milestone with no
 * dated task has no span and comes back in `undated` instead. `today` is `yyyy-MM-dd`.
 */
export function groupByMilestone(
  tasks: readonly MilestoneTask[],
  today: string,
): { groups: MilestoneGroup[]; undated: number } {
  type Draft = {
    start: string;
    end: string;
    dated: boolean;
    features: Map<string, FeatureProgress>;
  };
  const drafts = new Map<string, Draft>();
  for (const task of tasks) {
    let draft = drafts.get(task.milestone);
    if (!draft) {
      draft = { start: "", end: "", dated: false, features: new Map() };
      drafts.set(task.milestone, draft);
    }
    if (isSchedulable(task.startDate, task.dueDate)) {
      const start = task.startDate.slice(0, 10);
      const end = task.dueDate.slice(0, 10);
      if (!draft.dated || start < draft.start) draft.start = start;
      if (!draft.dated || end > draft.end) draft.end = end;
      draft.dated = true;
    }
    let feature = draft.features.get(task.feature);
    if (!feature) {
      feature = { name: task.feature, total: 0, done: 0 };
      draft.features.set(task.feature, feature);
    }
    if (task.columnId === CANCELLED) continue;
    feature.total += 1;
    if (task.columnId === DONE) feature.done += 1;
  }

  const groups: MilestoneGroup[] = [];
  let undated = 0;
  for (const [name, draft] of drafts) {
    if (!draft.dated) {
      undated += 1;
      continue;
    }
    const features = [...draft.features.values()].filter(
      (feature) => feature.total > 0,
    );
    features.sort((a, b) => a.name.localeCompare(b.name));
    const total = features.reduce((sum, feature) => sum + feature.total, 0);
    const done = features.reduce((sum, feature) => sum + feature.done, 0);
    groups.push({
      name,
      start: draft.start,
      end: draft.end,
      total,
      done,
      features,
      overdue: draft.end < today && done < total,
    });
  }
  groups.sort(
    (a, b) => a.start.localeCompare(b.start) || a.name.localeCompare(b.name),
  );
  return { groups, undated };
}
