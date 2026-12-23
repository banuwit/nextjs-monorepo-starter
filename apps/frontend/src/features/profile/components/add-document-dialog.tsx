"use client";

import { Input } from "@/components/ui/input";
import {
  NativeSelect,
  NativeSelectOption,
} from "@/components/ui/native-select";
import {
  DOCUMENT_CATEGORIES,
  profileDocumentSchema,
  type ProfileDocumentValues,
} from "../schemas/profile-document.schema";
import { ProfileFormDialog, ProfileFormField } from "./profile-form-dialog";

export function AddDocumentDialog(props: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onSave: (values: ProfileDocumentValues) => void;
}) {
  return (
    <ProfileFormDialog
      {...props}
      title="Add document"
      description="Attach a file of up to 10 MB. It stays in this browser tab until you reload."
      submitLabel="Add document"
      schema={profileDocumentSchema}
    >
      {(errors) => (
        <>
          <ProfileFormField name="file" label="File" error={errors.file}>
            {(control) => <Input {...control} type="file" />}
          </ProfileFormField>
          <ProfileFormField
            name="name"
            label="Document name"
            error={errors.name}
          >
            {(control) => (
              <Input
                {...control}
                autoComplete="off"
                placeholder="e.g. Tax form 2026"
              />
            )}
          </ProfileFormField>
          <ProfileFormField
            name="category"
            label="Category"
            error={errors.category}
          >
            {(control) => (
              <NativeSelect {...control} className="w-full">
                {DOCUMENT_CATEGORIES.map((category) => (
                  <NativeSelectOption key={category} value={category}>
                    {category}
                  </NativeSelectOption>
                ))}
              </NativeSelect>
            )}
          </ProfileFormField>
        </>
      )}
    </ProfileFormDialog>
  );
}
