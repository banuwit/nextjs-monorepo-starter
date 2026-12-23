"use client";

import { ComboboxFilter } from "@/components/filter/combobox-filter";
import { DateRangeFilter } from "@/components/filter/date-range-filter";

import {
  activeFilterCount,
  NO_TASK_FILTERS,
  type TaskFilters,
  UNASSIGNED_PERSON,
} from "../utils/task-filters";
import {
  getMemberOptions,
  scopeOptions,
  statusOptions,
} from "../utils/task-options";
import { useTaskReference } from "./task-reference";
import { ResetFiltersButton } from "@/components/filter/reset-filters-button";

type ListKey =
  "milestones" | "features" | "scopes" | "people" | "statuses" | "tags";

/**
 * The filters of the task views besides the search box: milestone, scope, feature, person in charge,
 * status, tags, and the start–due period. Choices come from the project on screen.
 */
export function TaskFilterBar({
  id,
  filters,
  onChange,
}: {
  /** Id of the row, for the `aria-controls` of the button that shows it. */
  id?: string;
  filters: TaskFilters;
  onChange: (filters: TaskFilters) => void;
}) {
  const reference = useTaskReference();
  const project = filters.project;
  const lists: {
    key: ListKey;
    placeholder: string;
    options: { value: string; label: string }[];
  }[] = [
    {
      key: "milestones",
      placeholder: "Milestone",
      options: reference.getMilestoneOptions(project),
    },
    { key: "scopes", placeholder: "Scope", options: scopeOptions },
    {
      key: "features",
      placeholder: "Feature",
      options: reference.getFeatureOptions(project),
    },
    {
      key: "people",
      placeholder: "Person in Charge",
      // Tasks without a person in charge can be picked too.
      options: [
        { value: UNASSIGNED_PERSON, label: "Unassigned" },
        ...getMemberOptions(project),
      ],
    },
    { key: "statuses", placeholder: "Status", options: statusOptions },
    {
      key: "tags",
      placeholder: "Tags",
      options: reference.getTagOptions(project),
    },
  ];

  return (
    // Its own row under the search and view controls.
    <div id={id} className="mt-1 flex basis-full flex-wrap items-center gap-2">
      {lists.map(({ key, placeholder, options }) => (
        <ComboboxFilter
          key={key}
          multiple
          trigger="popup"
          placeholder={placeholder}
          searchPlaceholder={`Search ${placeholder.toLowerCase()}…`}
          options={options}
          value={filters[key]}
          onValueChange={(value) => onChange({ ...filters, [key]: value })}
        />
      ))}
      <DateRangeFilter
        placeholder="Start – due"
        value={filters.period}
        onValueChange={(period) => onChange({ ...filters, period })}
      />
      {activeFilterCount(filters) > 0 ? (
        <ResetFiltersButton
          onClick={() =>
            onChange({ ...filters, ...NO_TASK_FILTERS, query: filters.query })
          }
        />
      ) : null}
    </div>
  );
}
