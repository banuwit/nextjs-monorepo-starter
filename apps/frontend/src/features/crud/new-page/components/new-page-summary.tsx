import { Card, CardContent } from "@/components/ui/card";
import type { NewPageExample } from "../types/new-page-example";

/** Angka ringkas di atas daftar; dihitung dari semua data, bukan hasil filter. */
export function NewPageSummary({ rows }: { rows: NewPageExample[] }) {
  const active = rows.filter((row) => row.isActive).length;
  const items = [
    { label: "Total data", value: rows.length },
    { label: "Aktif", value: active },
    { label: "Nonaktif", value: rows.length - active },
  ];

  return (
    <Card size="sm">
      <CardContent>
        <dl className="grid grid-cols-3 divide-x">
          {items.map((item) => (
            <div key={item.label} className="px-4 first:pl-0 last:pr-0">
              <dt className="text-xs text-muted-foreground">{item.label}</dt>
              <dd className="text-2xl font-semibold tabular-nums">
                {item.value}
              </dd>
            </div>
          ))}
        </dl>
      </CardContent>
    </Card>
  );
}
