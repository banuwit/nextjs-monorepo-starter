import type {
  ColumnId,
  TagColor,
  TaskChecklist,
  TaskProject,
  TaskRecord,
  TaskScope,
} from "@/features/task/types/task";

import { initialProjects } from "./project.mock";

const people = {
  nora: { label: "Nora Bennett", role: "Product manager" },
  clara: { label: "Clara Hughes", role: "UI/UX designer" },
  arham: { label: "Arham Khan", role: "Backend engineer" },
  rohan: { label: "Rohan Iyer", role: "Mobile engineer" },
  ethan: { label: "Ethan Brooks", role: "Frontend engineer" },
  hannah: { label: "Hannah Reed", role: "QA engineer" },
} as const;
type PersonId = keyof typeof people;
/** Everyone who can be a member of a project. */
export const projectPeople: TaskProject["members"] = Object.values(people);

type ProjectLists = {
  members: PersonId[];
  features: string[];
  milestones: string[];
  tags: [name: string, color: TagColor][];
};

const lists: Record<string, ProjectLists> = {
  "prj-001": {
    members: ["nora", "clara", "arham", "ethan", "hannah"],
    features: ["Sign in", "Orders", "Support", "Profile"],
    milestones: ["Sprint 1", "Sprint 2", "Sprint 3"],
    tags: [
      ["Frontend", "sky"],
      ["Backend", "violet"],
      ["Design", "pink"],
      ["Blocked", "red"],
    ],
  },
  "prj-002": {
    members: ["clara", "nora", "ethan"],
    features: ["Home page", "Portfolio", "Contact"],
    milestones: ["Design", "Build", "Launch"],
    tags: [
      ["Content", "amber"],
      ["Design", "pink"],
      ["SEO", "teal"],
    ],
  },
  "prj-003": {
    members: ["arham", "ethan", "hannah"],
    features: ["Daily report", "Alerts", "Export"],
    milestones: ["Data model", "First release"],
    tags: [
      ["Data", "indigo"],
      ["Performance", "orange"],
    ],
  },
  "prj-004": {
    members: ["rohan", "clara", "arham"],
    features: ["Points", "Rewards", "Notifications"],
    milestones: ["Discovery", "Beta"],
    tags: [
      ["Mobile", "cyan"],
      ["Research", "lime"],
    ],
  },
  "prj-005": {
    members: ["ethan", "arham", "nora"],
    features: ["Checkout", "Reconciliation"],
    milestones: ["Sandbox", "Go live"],
    tags: [
      ["Partner", "fuchsia"],
      ["Security", "red"],
    ],
  },
  "prj-006": {
    members: ["clara", "ethan"],
    features: ["Tokens", "Components"],
    milestones: ["Foundation", "Adoption"],
    tags: [["Design", "pink"]],
  },
  "prj-007": {
    members: ["hannah", "nora"],
    features: ["Articles", "Search"],
    milestones: ["Content audit", "Migration"],
    tags: [["Content", "amber"]],
  },
  "prj-008": {
    members: ["nora", "hannah"],
    features: ["Documents", "Orientation"],
    milestones: ["Pilot", "Rollout"],
    tags: [["HR", "green"]],
  },
};

const toItems = (projectId: string, kind: string, names: string[]) =>
  names.map((label, index) => ({
    value: `${projectId}-${kind}-${index + 1}`,
    label,
  }));

/** Members, features, milestones, and tags of the projects in `project.mock.ts`. */
export const taskProjects: TaskProject[] = initialProjects.map(
  ({ id, name }) => {
    const { members, features, milestones, tags } = lists[id]!;
    return {
      value: id,
      label: name,
      members: members.map((person) => people[person]),
      features: toItems(id, "feature", features),
      milestones: toItems(id, "milestone", milestones),
      tags: tags.map(([label, color], index) => ({
        value: `${id}-tag-${index + 1}`,
        label,
        color,
      })),
    };
  },
);

type TaskSeed = {
  title: string;
  status: ColumnId;
  milestone: string;
  feature: string;
  person?: PersonId;
  /** Start and due date; tasks may have neither. */
  dates?: [start: string, due: string];
  scope?: TaskScope;
  tags?: string[];
  note?: string;
  /** To-do groups: title, then items; a leading "x " marks an item as done. */
  todo?: Record<string, string[]>;
};

const seeds: Record<string, TaskSeed[]> = {
  "prj-001": [
    {
      title: "Map the customer journey",
      status: "done",
      milestone: "Sprint 1",
      feature: "Profile",
      person: "nora",
      dates: ["2026-09-01", "2026-09-08"],
      tags: ["Design"],
    },
    {
      title: "Sign-in page with email and password",
      status: "done",
      milestone: "Sprint 1",
      feature: "Sign in",
      person: "ethan",
      dates: ["2026-09-07", "2026-09-18"],
      tags: ["Frontend"],
      todo: { Build: ["x Form and validation", "x Error states"] },
    },
    {
      title: "Session API",
      status: "done",
      milestone: "Sprint 1",
      feature: "Sign in",
      person: "arham",
      dates: ["2026-09-07", "2026-09-16"],
      tags: ["Backend"],
    },
    {
      title: "Order list with filters",
      status: "in-progress",
      milestone: "Sprint 2",
      feature: "Orders",
      person: "ethan",
      dates: ["2026-09-21", "2026-10-09"],
      tags: ["Frontend"],
      note: "Keep the filters in the address, so a list can be shared.",
      todo: {
        Build: [
          "x Table and pagination",
          "x Status filter",
          "Date range filter",
          "Empty state",
        ],
        Checks: ["Keyboard navigation", "Mobile layout"],
      },
    },
    {
      title: "Order detail endpoint",
      status: "in-progress",
      milestone: "Sprint 2",
      feature: "Orders",
      person: "arham",
      dates: ["2026-09-23", "2026-10-06"],
      tags: ["Backend"],
      todo: { API: ["x Schema", "Query", "Contract test"] },
    },
    {
      title: "Track a delivery on the order page",
      status: "in-progress",
      milestone: "Sprint 3",
      feature: "Orders",
      scope: "change-request",
      dates: ["2026-10-12", "2026-10-23"],
      tags: ["Frontend", "Blocked"],
      note: "Waiting for the courier's test account.",
    },
    {
      title: "Support ticket form",
      status: "in-review",
      milestone: "Sprint 2",
      feature: "Support",
      person: "ethan",
      dates: ["2026-09-28", "2026-10-07"],
      tags: ["Frontend"],
    },
    {
      title: "Wrong total when an order has a voucher",
      status: "in-review",
      milestone: "Sprint 2",
      feature: "Orders",
      person: "arham",
      scope: "issue",
      dates: ["2026-10-02", "2026-10-05"],
      tags: ["Backend"],
    },
    {
      title: "Edit profile and addresses",
      status: "to-do",
      milestone: "Sprint 3",
      feature: "Profile",
      person: "ethan",
      dates: ["2026-10-12", "2026-10-21"],
      tags: ["Frontend"],
    },
    {
      title: "Bigger tap targets on the order cards",
      status: "to-do",
      milestone: "Sprint 3",
      feature: "Orders",
      person: "clara",
      scope: "revision",
      dates: ["2026-10-14", "2026-10-16"],
      tags: ["Design"],
    },
    {
      title: "Regression test before launch",
      status: "not-started",
      milestone: "Sprint 3",
      feature: "Sign in",
      person: "hannah",
      dates: ["2026-10-22", "2026-10-30"],
    },
    {
      title: "Live chat with support",
      status: "cancel",
      milestone: "Sprint 3",
      feature: "Support",
      scope: "change-request",
      note: "Moved to the next contract.",
    },
  ],
  "prj-002": [
    {
      title: "Moodboard and visual direction",
      status: "done",
      milestone: "Design",
      feature: "Home page",
      person: "clara",
      dates: ["2026-09-10", "2026-09-16"],
      tags: ["Design"],
    },
    {
      title: "Home page layout",
      status: "done",
      milestone: "Build",
      feature: "Home page",
      person: "ethan",
      dates: ["2026-09-17", "2026-09-29"],
    },
    {
      title: "Portfolio grid",
      status: "in-progress",
      milestone: "Build",
      feature: "Portfolio",
      person: "ethan",
      dates: ["2026-09-28", "2026-10-06"],
      todo: { Build: ["x Image sizes", "Category tabs"] },
    },
    {
      title: "Case study texts",
      status: "in-progress",
      milestone: "Launch",
      feature: "Portfolio",
      person: "nora",
      dates: ["2026-09-30", "2026-10-08"],
      tags: ["Content"],
    },
    {
      title: "Contact form",
      status: "in-review",
      milestone: "Build",
      feature: "Contact",
      person: "ethan",
      dates: ["2026-10-01", "2026-10-05"],
    },
    {
      title: "Page titles and descriptions",
      status: "to-do",
      milestone: "Launch",
      feature: "Home page",
      person: "nora",
      dates: ["2026-10-07", "2026-10-12"],
      tags: ["SEO", "Content"],
    },
  ],
  "prj-003": [
    {
      title: "Agree on the report numbers",
      status: "done",
      milestone: "Data model",
      feature: "Daily report",
      person: "arham",
      dates: ["2026-10-01", "2026-10-07"],
      tags: ["Data"],
    },
    {
      title: "Nightly data import",
      status: "in-progress",
      milestone: "Data model",
      feature: "Daily report",
      person: "arham",
      dates: ["2026-10-08", "2026-10-20"],
      tags: ["Data", "Performance"],
      todo: { Import: ["x Read the source files", "Retry on failure"] },
    },
    {
      title: "Daily report page",
      status: "in-progress",
      milestone: "First release",
      feature: "Daily report",
      person: "ethan",
      dates: ["2026-10-19", "2026-11-03"],
    },
    {
      title: "Alert when stock runs low",
      status: "to-do",
      milestone: "First release",
      feature: "Alerts",
      person: "arham",
      dates: ["2026-10-26", "2026-11-06"],
    },
    {
      title: "Export to CSV",
      status: "not-started",
      milestone: "First release",
      feature: "Export",
      dates: ["2026-11-05", "2026-11-12"],
      scope: "change-request",
    },
  ],
  "prj-004": [
    {
      title: "Interview ten regular customers",
      status: "to-do",
      milestone: "Discovery",
      feature: "Rewards",
      person: "clara",
      dates: ["2026-11-02", "2026-11-13"],
      tags: ["Research"],
    },
    {
      title: "Rules for earning points",
      status: "not-started",
      milestone: "Discovery",
      feature: "Points",
      person: "rohan",
      dates: ["2026-11-09", "2026-11-18"],
    },
    {
      title: "Points balance screen",
      status: "not-started",
      milestone: "Beta",
      feature: "Points",
      person: "rohan",
      dates: ["2026-11-23", "2026-12-04"],
      tags: ["Mobile"],
    },
    {
      title: "Reward reminder",
      status: "not-started",
      milestone: "Beta",
      feature: "Notifications",
      tags: ["Mobile"],
    },
  ],
  "prj-005": [
    {
      title: "Sandbox payment flow",
      status: "done",
      milestone: "Sandbox",
      feature: "Checkout",
      person: "ethan",
      dates: ["2026-09-15", "2026-09-28"],
    },
    {
      title: "Verify payment notifications",
      status: "in-progress",
      milestone: "Sandbox",
      feature: "Checkout",
      person: "arham",
      dates: ["2026-09-28", "2026-10-09"],
      tags: ["Security"],
    },
    {
      title: "Match payouts with orders",
      status: "to-do",
      milestone: "Go live",
      feature: "Reconciliation",
      person: "arham",
      dates: ["2026-10-12", "2026-10-27"],
    },
    {
      title: "Production keys from the payment partner",
      status: "not-started",
      milestone: "Go live",
      feature: "Checkout",
      person: "nora",
      tags: ["Partner"],
    },
  ],
  "prj-006": [
    {
      title: "Color and spacing tokens",
      status: "done",
      milestone: "Foundation",
      feature: "Tokens",
      person: "clara",
      dates: ["2026-08-03", "2026-08-21"],
      tags: ["Design"],
    },
    {
      title: "Buttons and form fields",
      status: "done",
      milestone: "Adoption",
      feature: "Components",
      person: "ethan",
      dates: ["2026-08-24", "2026-09-25"],
    },
  ],
  "prj-007": [
    {
      title: "List the articles to keep",
      status: "to-do",
      milestone: "Content audit",
      feature: "Articles",
      person: "hannah",
      dates: ["2026-11-10", "2026-11-17"],
      tags: ["Content"],
    },
    {
      title: "Search with typo tolerance",
      status: "not-started",
      milestone: "Migration",
      feature: "Search",
      dates: ["2026-11-18", "2026-11-27"],
    },
  ],
  "prj-008": [
    {
      title: "Upload employee documents",
      status: "done",
      milestone: "Pilot",
      feature: "Documents",
      person: "hannah",
      dates: ["2026-08-17", "2026-09-04"],
      tags: ["HR"],
    },
    {
      title: "First-day checklist",
      status: "done",
      milestone: "Rollout",
      feature: "Orientation",
      person: "nora",
      dates: ["2026-09-07", "2026-09-25"],
    },
  ],
};

const toChecklists = (
  taskId: string,
  groups: TaskSeed["todo"] = {},
): TaskChecklist[] =>
  Object.entries(groups).map(([title, items], group) => ({
    id: `${taskId}-list-${group + 1}`,
    title,
    items: items.map((text, index) => ({
      id: `${taskId}-item-${group + 1}-${index + 1}`,
      text: text.replace(/^x /, ""),
      done: text.startsWith("x "),
    })),
  }));

/** Sample tasks of every project, in the one manual order. */
export const initialTasks: TaskRecord[] = Object.entries(seeds)
  .flatMap(([projectId, tasks]) =>
    tasks.map((task, index) => ({
      ...task,
      projectId,
      id: `${projectId}-task-${index + 1}`,
    })),
  )
  .map((task, index) => ({
    id: task.id,
    order: index + 1,
    projectId: task.projectId,
    columnId: task.status,
    scope: task.scope ?? "in-scope",
    feature: task.feature,
    milestone: task.milestone,
    title: task.title,
    personInCharge: task.person ? people[task.person].label : "",
    startDate: task.dates?.[0] ?? "",
    dueDate: task.dates?.[1] ?? "",
    note: task.note ?? "",
    checklists: toChecklists(task.id, task.todo),
    tags: task.tags ?? [],
  }));
