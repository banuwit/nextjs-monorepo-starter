import type { ProfileEditValues } from "../schemas/profile-edit.schema";

export type ProfileField = { readonly label: string; readonly value: string };

export type ProfileColumns = ReadonlyArray<ReadonlyArray<ProfileField>>;

export type ProfileSection = {
  readonly title: string;
  readonly private?: boolean;
  readonly columns: ProfileColumns;
};

export type ProfileDocument = {
  id: string;
  name: string;
  category: string;
  updatedAt: string;
  status: string;
  restricted: boolean;
  /** Only on documents added in this visit; the sample documents have no file. */
  file?: File;
};

export type ProfileState = ProfileEditValues & {
  active: boolean;
  updatedAt: string;
};
