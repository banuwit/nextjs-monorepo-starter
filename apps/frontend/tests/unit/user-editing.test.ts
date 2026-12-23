import { describe, expect, it } from "vitest";

import {
  applyUserCellChanges,
  createUserCellDraft,
  getRowEditRows,
  rowEditReducer,
  userCellHistoryReducer,
} from "@/features/table/editable/sheet/utils/user-editing";
import type { RowEditState } from "@/features/table/editable/sheet/types/user-editing";
import { users as allUsers } from "@/mocks/user.mock";

const users = allUsers.slice(0, 3);
const [first, second] = users as [
  (typeof users)[number],
  (typeof users)[number],
];

describe("cell edits", () => {
  it("rejects the whole paste when one cell is invalid", () => {
    const result = applyUserCellChanges(users, [
      { id: first.id, field: "name", value: "Changed" },
      { id: second.id, field: "email", value: "not-an-email" },
    ]);
    expect(result.rows).toBe(users);
    expect(result.error).toContain(second.id);
  });

  it("rejects the whole change when one row is read-only", () => {
    const changes = [
      { id: first.id, field: "name" as const, value: "Changed" },
      { id: second.id, field: "name" as const, value: "Changed" },
    ];
    const result = applyUserCellChanges(users, changes, new Set([second.id]));
    expect(result.rows).toBe(users);
    expect(result.error).toContain(second.id);
  });

  it("rejects an email another user already has", () => {
    const result = applyUserCellChanges(users, [
      { id: second.id, field: "email", value: first.email },
    ]);
    expect(result.rows).toBe(users);
    expect(result.error).toBeTruthy();
  });

  it("undoes and redoes, and a new edit clears redo", () => {
    const start = { rows: users, past: [], future: [] };
    const rename = (value: string) => ({
      type: "apply" as const,
      changes: [{ id: first.id, field: "name" as const, value }],
    });
    const edited = userCellHistoryReducer(start, rename("One"));
    const undone = userCellHistoryReducer(edited, { type: "undo" });
    expect(undone.rows).toBe(users);
    expect(
      userCellHistoryReducer(undone, { type: "redo" }).rows[0]?.name,
    ).toBe("One");
    expect(userCellHistoryReducer(undone, rename("Two")).future).toEqual([]);
  });

  it("gives a new draft an unused id", () => {
    const draft = createUserCellDraft([...users, { ...first, id: "USR-120" }]);
    expect(draft.id).toBe("USR-121");
  });
});

describe("row edits", () => {
  const start: RowEditState = { rows: users, editing: null, message: "" };

  it("places a duplicate after its source and saves it only once valid", () => {
    const draft = rowEditReducer(start, { type: "duplicate", id: first.id });
    expect(getRowEditRows(draft).map((row) => row.id)[0]).toBe(first.id);
    expect(getRowEditRows(draft)[1]).toMatchObject({ email: "" });
    expect(rowEditReducer(draft, { type: "save" })).toBe(draft);

    const filled = rowEditReducer(draft, {
      type: "change",
      field: "email",
      value: "copy@example.com",
    });
    const saved = rowEditReducer(filled, { type: "save" });
    expect(saved.rows).toHaveLength(users.length + 1);
    expect(saved.editing).toBeNull();
  });

  it("locks the other rows while one is being edited", () => {
    const editing = rowEditReducer(start, { type: "edit", id: first.id });
    expect(rowEditReducer(editing, { type: "delete", id: second.id })).toBe(
      editing,
    );
    expect(rowEditReducer(editing, { type: "cancel" }).rows).toBe(users);
  });
});
