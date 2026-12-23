import type { ReactNode } from "react";

import { BackButton } from "@/components/back-button";
import { NavigationBreadcrumb } from "@/components/navigation-breadcrumb";

type PageHeadingProps = {
  title: string;
  currentPage: string;
  titleClassName?: string;
  /** Optional supporting line under the title, such as a date or summary. */
  description?: ReactNode;
  /** Parent page. Renders a back link left of the title. */
  backHref?: string;
  children?: ReactNode;
};

export function PageHeading({
  title,
  currentPage,
  titleClassName,
  description,
  backHref,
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
            {backHref && <BackButton href={backHref} />}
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
        {children && (
          <div className="flex flex-wrap items-center gap-2">{children}</div>
        )}
      </div>
    </div>
  );
}
