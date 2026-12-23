"use client";

import * as React from "react";

import { ColorBadge } from "@/components/color-badge";
import { StatusBadge } from "@/components/status-badge";
import {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectLabel,
  SelectSeparator,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { cn } from "@/lib/utils";

import { FilterClearable } from "./filter-clear-button";
import { FILTER_TRIGGER_CLEARABLE } from "./trigger-styles";
import type { SelectOption } from "./types";

export interface SelectFilterProps {
  /** Options sharing `group` render together under that heading. */
  options: SelectOption[];
  value: string | null;
  /** Fires immediately with the picked value, or `null` when cleared. */
  onValueChange: (value: string | null) => void;
  /** Filter name, e.g. "Role"; once a value is picked the trigger reads "Role: Admin". */
  placeholder?: string;
  className?: string;
  /**
   * Classes for the popup. The list scrolls (with scroll arrows) once it
   * outgrows `max-h-72` or the space left in the viewport, whichever is less.
   */
  contentClassName?: string;
  disabled?: boolean;
  /** Show the × once a value is picked. Set `false` when one option must stay selected, e.g. "Group by". */
  clearable?: boolean;
}

/**
 * A plain single-pick filter on shadcn `Select`, without search, for lists
 * read rather than typed at. Once a value is picked, a × replaces the chevron;
 * it is the only way to clear, since the list holds just the options.
 */
export function SelectFilter({
  options,
  value,
  onValueChange,
  placeholder = "Select...",
  className,
  contentClassName,
  disabled = false,
  clearable = true,
}: SelectFilterProps) {
  const items = options.map(({ label, value }) => ({ label, value }));
  const picked = options.find((option) => option.value === value);
  // "Status: Active": a filter in use never shows a bare value.
  const pickedText = picked && `${placeholder}: ${picked.label}`;

  /** Options in source order, split into groups; ungrouped ones come first. */
  const groups = React.useMemo(() => {
    const ordered: { name?: string; options: SelectOption[] }[] = [];
    const byName = new Map<string | undefined, SelectOption[]>();

    options.forEach((option) => {
      let bucket = byName.get(option.group);

      if (!bucket) {
        bucket = [];
        byName.set(option.group, bucket);
        ordered.push({ name: option.group, options: bucket });
      }

      bucket.push(option);
    });

    return ordered;
  }, [options]);

  return (
    <FilterClearable
      name={placeholder}
      onClear={value && clearable ? () => onValueChange(null) : undefined}
      disabled={disabled}
    >
      <Select
        items={items}
        value={value ?? null}
        disabled={disabled}
        onValueChange={onValueChange}
      >
        <SelectTrigger
          aria-label={pickedText ?? placeholder}
          className={cn(
            // Same resting look as the outline button behind FacetedFilter.
            "min-w-32 border-border bg-background text-foreground hover:bg-muted aria-expanded:bg-muted data-placeholder:text-foreground dark:border-input dark:bg-input/30 dark:hover:bg-input/50 dark:aria-expanded:bg-input/50 [&_svg]:text-foreground",
            value && clearable && FILTER_TRIGGER_CLEARABLE,
            className,
          )}
        >
          <SelectValue placeholder={placeholder}>
            {pickedText && (() => pickedText)}
          </SelectValue>
        </SelectTrigger>
        <SelectContent
          alignItemWithTrigger={false}
          align="start"
          className={cn(
            "max-h-[min(18rem,var(--available-height))]",
            contentClassName,
          )}
        >
          {groups.map((group, index) => (
            <React.Fragment key={group.name ?? `__ungrouped-${index}`}>
              {/* The popup itself has no padding to pull the rule back into. */}
              {index > 0 && <SelectSeparator className="mx-0 my-0" />}
              <SelectGroup>
                {group.name && <SelectLabel>{group.name}</SelectLabel>}
                {group.options.map((option) => (
                  <SelectItem
                    key={option.value}
                    value={option.value}
                    disabled={option.disabled}
                  >
                    {option.icon && (
                      <option.icon className="text-muted-foreground" />
                    )}
                    {option.description ? (
                      <span className="flex flex-col gap-0.5">
                        <span>{option.label}</span>
                        <span className="text-xs text-muted-foreground">
                          {option.description}
                        </span>
                      </span>
                    ) : option.tone ? (
                      <StatusBadge tone={option.tone}>{option.label}</StatusBadge>
                    ) : option.badgeColor ? (
                      <ColorBadge color={option.badgeColor}>
                        {option.label}
                      </ColorBadge>
                    ) : (
                      option.label
                    )}
                  </SelectItem>
                ))}
              </SelectGroup>
            </React.Fragment>
          ))}
        </SelectContent>
      </Select>
    </FilterClearable>
  );
}
