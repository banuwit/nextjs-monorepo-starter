/** Filter value for projects without a value in that column, e.g. no client. */
export const EMPTY_FILTER_VALUE = "__none__";

/** Filter options from the values in use; "No …" comes last, only when some project has no value. */
export function projectFilterOptions(
  values: readonly string[],
  emptyLabel: string,
) {
  const options = [...new Set(values.filter(Boolean))]
    .sort((a, b) => a.localeCompare(b, "en"))
    .map((value) => ({ label: value, value }));
  return values.some((value) => !value)
    ? [...options, { label: emptyLabel, value: EMPTY_FILTER_VALUE }]
    : options;
}

/** Whether a project value matches the picked option; without a pick everything matches. */
export function matchesProjectFilter(value: string, selected: string | null) {
  if (!selected) return true;
  return selected === EMPTY_FILTER_VALUE ? !value : value === selected;
}
