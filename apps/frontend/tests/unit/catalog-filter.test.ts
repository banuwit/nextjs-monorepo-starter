import { describe, expect, it } from "vitest";

import {
  countActiveCatalogFilters,
  createEmptyCatalogFilter,
  listCatalogChips,
  matchesCatalogFilter,
  removeCatalogChip,
} from "@/features/filter/sidebar/utils/catalog-filter";
import { catalogProducts, PRICE_MAX } from "@/mocks/filter-sidebar.mock";

const empty = createEmptyCatalogFilter(PRICE_MAX);
const product = catalogProducts[0]!;

describe("catalog filter", () => {
  it("shows every product without filters", () => {
    expect(catalogProducts.every((p) => matchesCatalogFilter(p, empty))).toBe(
      true,
    );
    expect(countActiveCatalogFilters(empty, PRICE_MAX)).toBe(0);
  });

  it("includes both ends of the price range", () => {
    const at = (min: number, max: number) =>
      matchesCatalogFilter(product, { ...empty, priceRange: [min, max] });
    expect(at(product.price, product.price)).toBe(true);
    expect(at(product.price + 1, PRICE_MAX)).toBe(false);
  });

  it("needs one of the sizes and all of the facets", () => {
    const size = product.sizes[0]!;
    const state = { ...empty, sizes: [size, "none"], brands: [product.brand] };
    expect(matchesCatalogFilter(product, state)).toBe(true);
    expect(matchesCatalogFilter(product, { ...state, brands: ["none"] })).toBe(
      false,
    );
  });

  it("returns to the empty state once every chip is removed", () => {
    const full = {
      ...empty,
      department: product.department,
      categories: [product.category],
      materials: [product.material],
      brands: [product.brand],
      colors: [product.color],
      sizes: [product.sizes[0]!],
      rating: 4,
      priceRange: [10, 50] as [number, number],
    };
    const chips = listCatalogChips(full, {
      department: new Map(),
      category: new Map(),
      material: new Map(),
      brand: new Map(),
      color: new Map(),
      rating: new Map(),
      priceMax: PRICE_MAX,
    });
    expect(chips).toHaveLength(8);
    expect(
      chips.reduce(
        (state, chip) => removeCatalogChip(state, chip.id, PRICE_MAX),
        full as typeof empty,
      ),
    ).toEqual(empty);
  });
});
