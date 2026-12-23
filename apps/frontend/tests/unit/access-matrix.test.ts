import { describe, expect, it } from "vitest";

import {
  listPermissionIds,
  toggleGrant,
} from "@/features/access-management/utils/access-matrix";
import {
  initialAccessMatrix,
  permissionPages,
} from "@/mocks/access-management.mock";
import { ancestorIds } from "@/utils/tree";

const toggle = (role: string, page: string, action: string, on: boolean) =>
  toggleGrant(initialAccessMatrix, permissionPages, role, page, action, on)
    .grants[role] ?? [];

describe("menu permissions", () => {
  it("grants view on the page and every menu above", () => {
    const grants = toggle("billing", "sso", "enforce", true);
    expect(grants).toEqual(
      expect.arrayContaining([
        "sso.enforce",
        "sso.view",
        "settings.view",
        "administration.view",
      ]),
    );
    expect(grants).not.toContain("api-keys.view");
  });

  it("revokes everything below when view is revoked", () => {
    expect(
      toggle("admin", "settings", "view", false).filter((id) =>
        /^(settings|sso|api-keys)\./.test(id),
      ),
    ).toEqual([]);
    expect(toggle("admin", "settings", "view", false)).toContain(
      "members.view",
    );
    expect(
      toggle("admin", "administration", "view", false).every((id) =>
        /^(projects|billing)\./.test(id),
      ),
    ).toBe(true);
  });

  it("revokes only the action itself otherwise", () => {
    expect(toggle("member", "projects", "create", false)).toContain(
      "projects.view",
    );
  });

  it("starts from sample grants that follow the same rule", () => {
    const known = new Set(listPermissionIds(permissionPages));
    for (const grants of Object.values(initialAccessMatrix.grants)) {
      for (const id of grants) {
        expect(known).toContain(id);
        const page = id.split(".")[0] ?? "";
        for (const menu of [page, ...ancestorIds(permissionPages, page)])
          expect(grants).toContain(`${menu}.view`);
      }
    }
  });
});
