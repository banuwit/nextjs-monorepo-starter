"use client";

import { XIcon } from "lucide-react";
import type * as React from "react";

import { Button } from "@/components/ui/button";

/**
 * Wraps a single-pick filter trigger and lays a clear (×) button over its chevron.
 * The button is a sibling of the trigger because a button inside a button is invalid.
 * Give the trigger `FILTER_TRIGGER_CLEARABLE` while this is shown.
 */
export function FilterClearable({
  name,
  onClear,
  disabled,
  children,
}: {
  /** Filter name, read as "Clear <name>". */
  name: string;
  /** Omit while nothing is picked; the wrapper stays so the trigger is not remounted. */
  onClear?: () => void;
  disabled?: boolean;
  children: React.ReactNode;
}) {
  return (
    <div className="relative inline-flex">
      {children}
      {onClear && (
        <Button
          type="button"
          variant="ghost"
          size="icon-xs"
          aria-label={`Clear ${name}`}
          disabled={disabled}
          className="absolute inset-y-0 right-1 my-auto text-muted-foreground transition-none hover:bg-destructive/10 hover:text-destructive active:translate-y-0"
          onClick={(event) => {
            // This button disappears on clear; keep keyboard focus on the filter.
            event.currentTarget.parentElement
              ?.querySelector<HTMLElement>("[role=combobox], button")
              ?.focus();
            onClear();
          }}
        >
          <XIcon />
        </Button>
      )}
    </div>
  );
}
