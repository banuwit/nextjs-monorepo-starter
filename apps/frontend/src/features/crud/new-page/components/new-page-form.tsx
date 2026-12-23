"use client";

import {
  CrudForm,
  type CrudField,
  type CrudFormProps,
} from "@/components/crud/crud-form";
import { CrudChildTable } from "@/components/crud/crud-child-table";
import {
  crudSchemas,
  parameterOverrideSchema,
  type ParameterOverride,
} from "@/mocks/crud-model";
import type { NewPageExample } from "../types/new-page-example";
import { newPageOverrideColumns } from "./new-page-columns";

const overrideFields: CrudField<ParameterOverride>[] = [
  {
    name: "environment",
    label: "Lingkungan",
    type: "select",
    required: true,
    options: [
      { value: "development", label: "Development" },
      { value: "staging", label: "Staging" },
      { value: "production", label: "Production" },
    ],
  },
  { name: "value", label: "Nilai", type: "textarea" },
  { name: "note", label: "Catatan" },
];

const fields: CrudField<NewPageExample>[] = [
  {
    name: "key",
    label: "Key",
    section: "Identitas",
    required: true,
    placeholder: "app.name",
  },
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
    section: "Isi parameter",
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
  {
    name: "color",
    label: "Warna penanda",
    format: "hex-color",
    description: "Mewarnai badge key pada daftar.",
  },
  {
    name: "overrides",
    label: "Nilai per lingkungan",
    type: "rows",
    description: "Opsional. Menggantikan nilai di atas untuk satu lingkungan.",
    renderRows: (control) => (
      <CrudChildTable<ParameterOverride>
        {...control}
        childLabel="nilai lingkungan"
        columns={newPageOverrideColumns}
        rowLabel={(row) => row.environment}
        schema={parameterOverrideSchema}
        fields={overrideFields}
        defaults={{ environment: "development", value: "", note: "" }}
      />
    ),
  },
  { name: "isActive", label: "Parameter aktif", type: "boolean" },
];

export function NewPageForm(props: CrudFormProps<NewPageExample>) {
  return (
    <CrudForm
      {...props}
      schema={crudSchemas.parameters}
      fields={fields}
      submitLabel={props.record ? undefined : "Tambah parameter"}
      defaults={{
        key: "",
        value: "",
        type: "string",
        description: "",
        isActive: true,
        color: "",
        overrides: [],
      }}
    />
  );
}
