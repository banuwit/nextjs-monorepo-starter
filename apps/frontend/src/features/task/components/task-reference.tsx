"use client";

import {
  createContext,
  useContext,
  useMemo,
  useState,
  type ReactNode,
} from "react";

import { createId } from "@/utils/create-id";

import type { ProjectItemKind, TagColor } from "../types/task";
import {
  getFeatureOptions,
  getMilestoneOptions,
  getProjectItems,
  getProjectTags,
  getTagOptions,
  tagColorOf,
  updateProjectList,
  type ProjectListKind,
} from "../utils/task-options";
import { nextTagColor } from "../utils/tag-colors";

type TaskReference = {
  getMilestoneOptions: typeof getMilestoneOptions;
  getFeatureOptions: typeof getFeatureOptions;
  getTagOptions: typeof getTagOptions;
  /** Feature or milestone records of one project, for the editor. */
  getProjectItems: typeof getProjectItems;
  /** Tag records of one project, for the tag editor. */
  getProjectTags: typeof getProjectTags;
  /** Color of a tag by name. */
  getTagColor: typeof tagColorOf;
  addItem: (kind: ProjectItemKind, projectId: string, name: string) => void;
  renameItem: (
    kind: ProjectItemKind,
    projectId: string,
    id: string,
    name: string,
  ) => void;
  /** Without `color` the tag takes the next one of the rotation, so neighbouring tags differ. */
  addTag: (projectId: string, name: string, color?: TagColor) => void;
  updateTag: (
    projectId: string,
    id: string,
    patch: { label?: string; color?: TagColor },
  ) => void;
  deleteItem: (kind: ProjectListKind, projectId: string, id: string) => void;
  /** Puts a list in the order of `ids`. */
  reorderList: (
    kind: ProjectListKind,
    projectId: string,
    ids: string[],
  ) => void;
};

const TaskReferenceContext = createContext<TaskReference | null>(null);

/** Milestones, features, and tags a task can pick from, and the changes made to them on this page. */
export function TaskReferenceProvider({ children }: { children: ReactNode }) {
  // `updateProjectList` changes the shared option data; this makes consumers read it again.
  const [revision, setRevision] = useState(0);

  const value = useMemo<TaskReference>(() => {
    void revision;
    const change: typeof updateProjectList = (kind, projectId, update) => {
      updateProjectList(kind, projectId, update);
      setRevision((current) => current + 1);
    };
    return {
      getMilestoneOptions,
      getFeatureOptions,
      getTagOptions,
      getProjectItems,
      getProjectTags,
      getTagColor: tagColorOf,
      addItem: (kind, projectId, name) =>
        change(kind, projectId, (items) => [
          ...items,
          { value: createId(), label: name },
        ]),
      renameItem: (kind, projectId, id, name) =>
        change(kind, projectId, (items) =>
          items.map((item) =>
            item.value === id ? { ...item, label: name } : item,
          ),
        ),
      addTag: (projectId, name, color) =>
        change("tag", projectId, (tags) => [
          ...tags,
          {
            value: createId(),
            label: name,
            color: color ?? nextTagColor(tags.length),
          },
        ]),
      updateTag: (projectId, id, patch) =>
        change("tag", projectId, (tags) =>
          tags.map((tag) => (tag.value === id ? { ...tag, ...patch } : tag)),
        ),
      deleteItem: (kind, projectId, id) =>
        change(
          kind,
          projectId,
          (items) => items.filter((item) => item.value !== id) as typeof items,
        ),
      reorderList: (kind, projectId, ids) =>
        change(
          kind,
          projectId,
          (items) =>
            [...items].sort(
              (a, b) => ids.indexOf(a.value) - ids.indexOf(b.value),
            ) as typeof items,
        ),
    };
  }, [revision]);

  return (
    <TaskReferenceContext.Provider value={value}>
      {children}
    </TaskReferenceContext.Provider>
  );
}

export function useTaskReference() {
  const reference = useContext(TaskReferenceContext);
  if (!reference)
    throw new Error("useTaskReference requires TaskReferenceProvider.");
  return reference;
}
