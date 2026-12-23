"use client";

import { Search, X } from "lucide-react";
import * as React from "react";

import {
  InputGroup,
  InputGroupAddon,
  InputGroupButton,
  InputGroupInput,
} from "@/components/ui/input-group";
import { cn } from "@/lib/utils";

export interface SearchFilterProps {
  /** Initial text. A later change from outside (e.g. browser Back) replaces the text. */
  defaultValue?: string;
  /** Fires after the user stops typing for `debounceMs`, and at once on clear. */
  onValueChange: (value: string) => void;
  placeholder?: string;
  /** Delay before `onValueChange` fires while typing. Default: 300. */
  debounceMs?: number;
  className?: string;
}

/**
 * A text search box with a debounced change callback and a clear button.
 *
 * Uncontrolled on purpose: the draft text lives here so typing stays smooth
 * while the caller only sees settled values (a URL update, a server query, …).
 */
export function SearchFilter({
  defaultValue = "",
  onValueChange,
  placeholder = "Search...",
  debounceMs = 300,
  className,
}: SearchFilterProps) {
  const [value, setValue] = React.useState(defaultValue);
  const [sent, setSent] = React.useState(defaultValue);
  const [seen, setSeen] = React.useState(defaultValue);
  const timeout = React.useRef<ReturnType<typeof setTimeout> | null>(null);
  const onValueChangeRef = React.useRef(onValueChange);

  React.useEffect(() => {
    onValueChangeRef.current = onValueChange;
  }, [onValueChange]);

  React.useEffect(
    () => () => {
      if (timeout.current) clearTimeout(timeout.current);
    },
    [],
  );

  // Keep the draft when `defaultValue` is only our own value coming back
  // (possibly trimmed by the server); replace it when it changed elsewhere.
  if (defaultValue !== seen) {
    setSeen(defaultValue);
    if (defaultValue.trim() !== sent.trim()) {
      setValue(defaultValue);
      setSent(defaultValue);
    }
  }

  const emit = (next: string) => {
    setSent(next);
    onValueChangeRef.current(next);
  };

  const update = (next: string, immediate = false) => {
    setValue(next);
    if (timeout.current) clearTimeout(timeout.current);
    if (immediate) {
      emit(next);
      return;
    }
    timeout.current = setTimeout(() => emit(next), debounceMs);
  };

  return (
    <InputGroup className={cn("w-56", className)}>
      <InputGroupAddon>
        <Search />
      </InputGroupAddon>
      <InputGroupInput
        type="search"
        placeholder={placeholder}
        aria-label={placeholder}
        value={value}
        onChange={(event) => update(event.target.value)}
        className="[&::-webkit-search-cancel-button]:hidden"
      />
      {value && (
        <InputGroupAddon align="inline-end">
          <InputGroupButton
            size="icon-xs"
            variant="ghost"
            aria-label="Clear search"
            onClick={(event) => {
              // This button disappears on clear; keep keyboard focus on the search box.
              event.currentTarget
                .closest("[data-slot=input-group]")
                ?.querySelector("input")
                ?.focus();
              update("", true);
            }}
          >
            <X />
          </InputGroupButton>
        </InputGroupAddon>
      )}
    </InputGroup>
  );
}
