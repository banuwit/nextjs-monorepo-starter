"use client";

import type { ReactNode } from "react";
import { InfoIcon } from "lucide-react";

import { Button } from "@/components/ui/button";
import {
  Popover,
  PopoverContent,
  PopoverTitle,
  PopoverTrigger,
} from "@/components/ui/popover";

/** Delay before a hover opens the popover, so passing the pointer over does not flash it. */
const HOVER_DELAY = 150;

/** Info icon next to a card title. The explanation opens on hover, click, or keyboard. */
export function InfoPopover({
  title,
  children,
}: {
  /** Heading of the explanation and name of the button, e.g. "About OEE". */
  title: string;
  children: ReactNode;
}) {
  return (
    <Popover>
      <PopoverTrigger
        openOnHover
        delay={HOVER_DELAY}
        render={
          <Button
            variant="ghost"
            size="icon-xs"
            aria-label={title}
            className="text-muted-foreground"
          />
        }
      >
        <InfoIcon />
      </PopoverTrigger>
      <PopoverContent
        align="start"
        className="w-80 max-w-[calc(100vw-2rem)] font-sans font-normal"
      >
        <PopoverTitle>{title}</PopoverTitle>
        {children}
      </PopoverContent>
    </Popover>
  );
}
