export type CrudPanelTarget =
  { mode: "create" } | { mode: "view" | "edit"; id: string };

/** Panel yang diminta alamat: `?panel=new`, `?panel=view&id=…`, atau `?panel=edit&id=…`. */
export function readPanel(search: string): CrudPanelTarget | null {
  const params = new URLSearchParams(search);
  const mode = params.get("panel");
  const id = params.get("id");
  if (mode === "new") return { mode: "create" };
  return id && (mode === "view" || mode === "edit") ? { mode, id } : null;
}

/** Query untuk panel ini (`null` = tertutup); parameter lain dipertahankan. */
export function panelSearch(search: string, panel: CrudPanelTarget | null) {
  const params = new URLSearchParams(search);
  params.delete("panel");
  params.delete("id");
  if (panel) params.set("panel", panel.mode === "create" ? "new" : panel.mode);
  if (panel && "id" in panel) params.set("id", panel.id);
  const query = params.toString();
  return query && `?${query}`;
}
