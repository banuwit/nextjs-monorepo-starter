import type { ReactNode } from "react";

import { ColorBadge } from "@/components/color-badge";
import { StatusBadge } from "@/components/status-badge";
import { Badge } from "@/components/ui/badge";
import type { NewPageExample } from "../types/new-page-example";

/** Satu data di tampilan Grid. */
export function NewPageCard({
  row,
  actions,
}: {
  row: NewPageExample;
  actions: ReactNode;
}) {
  return (
    <div className="flex h-full flex-col gap-2 rounded-lg border p-3">
      <div className="flex items-start justify-between gap-2">
        <div className="min-w-0">
          <p className="truncate font-medium" title={row.key}>
            {row.color ? (
              <ColorBadge color={row.color} className="max-w-full">
                <span className="truncate">{row.key}</span>
              </ColorBadge>
            ) : (
              row.key
            )}
          </p>
          <p className="truncate text-muted-foreground" title={row.value}>
            {row.value || "–"}
          </p>
        </div>
        {actions}
      </div>
      <p className="line-clamp-2 text-xs text-muted-foreground">
        {row.description}
      </p>
      <div className="mt-auto flex gap-1">
        <Badge variant="outline">{row.type}</Badge>
        <StatusBadge tone={row.isActive ? "emerald" : "slate"}>
          {row.isActive ? "Aktif" : "Nonaktif"}
        </StatusBadge>
      </div>
    </div>
  );
}
