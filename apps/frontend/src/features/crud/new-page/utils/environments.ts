import type { FormSelectOption } from "@/components/form/form-select";

/** `badgeColor` stands in for a color stored with master data, picked by the user. */
export const environmentOptions: FormSelectOption[] = [
  { value: "development", label: "Development", badgeColor: "#2563eb" },
  { value: "staging", label: "Staging", badgeColor: "#d97706" },
  { value: "production", label: "Production", badgeColor: "#dc2626" },
];
