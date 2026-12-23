"use client";

import {
  CrudForm,
  type CrudField,
  type CrudFormProps,
} from "@/components/crud/crud-form";
import { crudSchemas } from "@/mocks/crud-model";
import type { TabsExample } from "../types/tabs-example";

const fields: CrudField<TabsExample>[] = [
  { name: "key", label: "Key", required: true, placeholder: "app.name" },
  {
    name: "type",
    label: "Tipe",
    type: "select",
    required: true,
    options: ["string", "number", "boolean", "json"].map((value) => ({
      value,
      label: value,
    })),
  },
  {
    name: "value",
    label: "Nilai",
    type: "textarea",
    description:
      "Boolean: true / false. JSON harus valid. Jangan isi password, token, atau secret.",
  },
  {
    name: "description",
    label: "Deskripsi",
    type: "textarea",
    placeholder: "Kegunaan parameter ini…",
  },
  { name: "isActive", label: "Parameter aktif", type: "boolean" },
];

export function TabsForm({
  active,
  ...props
}: CrudFormProps<TabsExample> & {
  /** Status awal data baru, sesuai tab yang terbuka. */
  active: boolean;
}) {
  return (
    <CrudForm
      {...props}
      schema={crudSchemas.parameters}
      fields={fields}
      defaults={{
        key: "",
        value: "",
        type: "string",
        description: "",
        isActive: active,
      }}
    />
  );
}
