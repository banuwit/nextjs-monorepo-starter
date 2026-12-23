"use client";

import { Input } from "@/components/ui/input";
import {
  NativeSelect,
  NativeSelectOption,
} from "@/components/ui/native-select";
import { Textarea } from "@/components/ui/textarea";
import {
  profileEditSchema,
  WORKPLACES,
  type ProfileEditValues,
} from "../schemas/profile-edit.schema";
import { ProfileFormDialog, ProfileFormField } from "./profile-form-dialog";

export function EditProfileDialog({
  values,
  ...props
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  values: ProfileEditValues;
  onSave: (values: ProfileEditValues) => void;
}) {
  return (
    <ProfileFormDialog
      {...props}
      title="Edit profile"
      description="Update your role, workplace, and introduction."
      submitLabel="Save changes"
      schema={profileEditSchema}
    >
      {(errors) => (
        <>
          <ProfileFormField
            name="jobTitle"
            label="Job title"
            error={errors.jobTitle}
          >
            {(control) => <Input {...control} defaultValue={values.jobTitle} />}
          </ProfileFormField>
          <ProfileFormField
            name="workplace"
            label="Workplace"
            error={errors.workplace}
          >
            {(control) => (
              <NativeSelect
                {...control}
                defaultValue={values.workplace}
                className="w-full"
              >
                {WORKPLACES.map((workplace) => (
                  <NativeSelectOption key={workplace} value={workplace}>
                    {workplace}
                  </NativeSelectOption>
                ))}
              </NativeSelect>
            )}
          </ProfileFormField>
          <ProfileFormField
            name="timeZone"
            label="Time zone"
            error={errors.timeZone}
          >
            {(control) => (
              <Input
                {...control}
                defaultValue={values.timeZone}
                placeholder="UTC+7"
              />
            )}
          </ProfileFormField>
          <ProfileFormField name="bio" label="About" error={errors.bio}>
            {(control) => (
              <Textarea {...control} defaultValue={values.bio} rows={6} />
            )}
          </ProfileFormField>
        </>
      )}
    </ProfileFormDialog>
  );
}
