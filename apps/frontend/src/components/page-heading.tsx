import Link from "next/link";
import { ArrowLeftIcon } from "lucide-react";
import type { MouseEvent, ReactNode } from "react";

import { NavigationBreadcrumb } from "@/components/navigation-breadcrumb";
import { Button } from "@/components/ui/button";

type PageHeadingProps = {
  title: string;
  currentPage: string;
  titleClassName?: string;
  /** Optional supporting line under the title, such as a date or summary. */
  description?: ReactNode;
  /** Parent page. Renders a back link left of the title. */
  backHref?: string;
  /** Runs before going back; call `preventDefault()` to stay (e.g. unsaved changes). */
  onBack?: (event: MouseEvent<HTMLElement>) => void;
  children?: ReactNode;
};

export function PageHeading({
  title,
  currentPage,
  titleClassName,
  description,
  backHref,
  onBack,
  children,
}: PageHeadingProps) {
  return (
    <div className="flex flex-col">
      {/* Desktop: breadcrumb ada di header; di dalam floating window tidak ada header. */}
      <NavigationBreadcrumb
        currentPage={currentPage}
        className="md:[html:not([data-embed])_&]:hidden"
      />
      <div
        data-slot="page-heading-content"
        className="flex flex-col items-start gap-3 sm:flex-row sm:items-center sm:justify-between"
      >
        <div className="flex min-w-0 flex-col gap-1">
          <div className="flex min-w-0 items-center gap-2.5">
            {backHref && (
              <Button
                variant="outline"
                size="icon-sm"
                nativeButton={false}
                aria-label="Back"
                title="Back"
                onClick={onBack}
                render={<Link href={backHref} />}
              >
                <ArrowLeftIcon />
              </Button>
            )}
            <h1
              className={
                titleClassName ?? "text-2xl font-semibold tracking-tight"
              }
            >
              {title}
            </h1>
          </div>
          {description && (
            <div className="text-sm text-muted-foreground">{description}</div>
          )}
        </div>
        {children && <div className="flex flex-wrap items-center gap-2">{children}</div>}
      </div>
    </div>
  );
}
