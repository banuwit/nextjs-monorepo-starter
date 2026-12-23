import { expect, it } from "vitest";

import { filterNavigation, firstPage } from "@/components/layout/menu-search-tree";

const navigation = [
  { title: "Page", items: [{ title: "Leads", url: "/leads" }] },
  {
    title: "Documentation",
    items: [
      {
        title: "Table",
        url: "#",
        items: [
          { title: "Base", url: "/table/base" },
          { title: "Scroll", url: "/table/scroll" },
        ],
      },
    ],
  },
];

it("filters menus by page, parent, or section title", () => {
  expect(filterNavigation(navigation, " SCROLL ")).toEqual([
    {
      title: "Documentation",
      items: [
        {
          title: "Table",
          url: "#",
          items: [{ title: "Scroll", url: "/table/scroll" }],
        },
      ],
    },
  ]);
  expect(filterNavigation(navigation, "table")[0]?.items[0]?.items).toHaveLength(2);
  expect(filterNavigation(navigation, "documentation")).toHaveLength(1);
  expect(filterNavigation(navigation, "nothing")).toEqual([]);
});

it("finds the first page through parent menus", () => {
  expect(firstPage(navigation[1]?.items ?? [])?.url).toBe("/table/base");
  expect(firstPage([])).toBeUndefined();
});
