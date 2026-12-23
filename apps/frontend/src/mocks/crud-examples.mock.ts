import { initialCrudData } from "./crud.mock";
import type { MockEntity, ParameterOverride } from "./crud-model";

/** Nilai per lingkungan bawaan; parameter ini juga contoh data yang belum boleh dihapus. */
const overrides: Record<string, [ParameterOverride["environment"], string][]> =
  {
    "param-pages": [
      ["staging", "20"],
      ["production", "50"],
    ],
  };

// A separate copy of Parameter records for the frontend-only CRUD examples.
export const initialCrudExamples = initialCrudData.parameters.map((record) => ({
  ...record,
  id: `example-${record.id}`,
  ...(overrides[record.id] && {
    overrides: overrides[record.id]?.map(([environment, value]) => ({
      id: `example-${record.id}-${environment}`,
      createdAt: record.createdAt,
      updatedAt: record.updatedAt,
      environment,
      value,
      note: "",
    })),
  }),
})) satisfies MockEntity<"parameters">[];
