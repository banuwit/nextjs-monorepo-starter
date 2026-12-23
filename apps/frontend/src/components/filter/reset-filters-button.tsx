"use client";

import type { ComponentProps } from "react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

/**
 * "Reset filters" for custom list pages (outside the Data Grid toolbar): red text without a filled
 * background, tinted only on hover like the clear (×) button of the filters. Render it only while a filter is set.
 */
export function ResetFiltersButton({
  children = "Reset filters",
  className,
  ...props
}: Omit<ComponentProps<typeof Button>, "variant" | "size">) {
  return (
    <Button
      type="button"
      variant="ghost"
      size="sm"
      className={cn(
        "text-destructive hover:bg-destructive/10 hover:text-destructive dark:hover:bg-destructive/20",
        className,
      )}
      {...props}
    >
      {children}
    </Button>
  );
}
