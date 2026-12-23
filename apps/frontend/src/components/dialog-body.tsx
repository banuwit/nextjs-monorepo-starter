import type { ComponentProps } from "react";

import { cn } from "@/lib/utils";

/**
 * Classes for a `DialogContent` whose header and footer stay in view while only the
 * body scrolls (the shadcn "sticky footer" dialog): `<DialogContent className={dialogFrame}>`
 * with a `DialogHeader`, a `DialogBody`, and a `DialogFooter`.
 */
export const dialogFrame = "flex max-h-[90dvh] flex-col";

/** The scrolling part of a dialog framed with `dialogFrame`; bleeds out of the content padding. */
export function DialogBody({ className, ...props }: ComponentProps<"div">) {
  return (
    <div
      data-slot="dialog-body"
      className={cn("-mx-4 min-h-0 flex-1 overflow-y-auto px-4", className)}
      {...props}
    />
  );
}
