/** A record that sits under another one; no `parentId`, or one that is not in the list, is a root. */
export type TreeRecord = { id: string; parentId?: string };

/** A record placed in the tree: how deep it sits and whether it has children. */
export type TreeNode<T> = { row: T; depth: number; hasChildren: boolean };

function childrenByParent<T extends TreeRecord>(rows: readonly T[]) {
  const ids = new Set(rows.map((row) => row.id));
  const children = new Map<string | undefined, T[]>();
  for (const row of rows) {
    const parent =
      row.parentId !== undefined && ids.has(row.parentId)
        ? row.parentId
        : undefined;
    children.set(parent, [...(children.get(parent) ?? []), row]);
  }
  return children;
}

/** Rows depth-first in list order, without the descendants of collapsed records. */
export function flattenTree<T extends TreeRecord>(
  rows: readonly T[],
  collapsed: ReadonlySet<string> = new Set(),
): TreeNode<T>[] {
  const children = childrenByParent(rows);
  const visit = (parent: string | undefined, depth: number): TreeNode<T>[] =>
    (children.get(parent) ?? []).flatMap((row) => {
      const hasChildren = children.has(row.id);
      return [
        { row, depth, hasChildren },
        ...(hasChildren && !collapsed.has(row.id)
          ? visit(row.id, depth + 1)
          : []),
      ];
    });
  return visit(undefined, 0);
}

/** Ids of the records that have children, i.e. what "Collapse all" collapses. */
export function parentIds(rows: readonly TreeRecord[]) {
  return new Set(
    [...childrenByParent(rows).keys()].filter((id) => id !== undefined),
  );
}

/** Ids of every ancestor, nearest first. */
export function ancestorIds(rows: readonly TreeRecord[], id: string) {
  const parents = new Map(rows.map((row) => [row.id, row.parentId]));
  const result: string[] = [];
  let parent = parents.get(id);
  while (parent !== undefined && parents.has(parent)) {
    result.push(parent);
    parent = parents.get(parent);
  }
  return result;
}

/** Ids of every record below this one. */
export function descendantIds(
  rows: readonly TreeRecord[],
  id: string,
): string[] {
  return rows.flatMap((row) =>
    row.parentId === id ? [row.id, ...descendantIds(rows, row.id)] : [],
  );
}
