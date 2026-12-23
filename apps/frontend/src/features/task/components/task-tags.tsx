"use client";

import { createContext, useContext } from "react";
import { PencilIcon } from "lucide-react";

import { ComboboxFilter } from "@/components/filter/combobox-filter";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

import { tagColorClasses } from "../utils/tag-colors";
import { useTaskReference } from "./task-reference";

/** Opens the tag editor of a project; provided by the Task page. */
export const TagEditorContext = createContext<
  ((projectId: string) => void) | null
>(null);

/** Tag names as small badges in their color; past `max` the rest is a "+n" count. */
export function TaskTags({
  projectId,
  tags,
  max,
  className,
}: {
  projectId: string;
  tags: string[];
  max?: number;
  className?: string;
}) {
  const reference = useTaskReference();
  if (!tags.length) return null;
  const shown = max === undefined ? tags : tags.slice(0, max);
  const hidden = tags.length - shown.length;
  return (
    <span
      className={cn("flex min-w-0 flex-wrap items-center gap-1", className)}
      title={tags.join(", ")}
    >
      {shown.map((tag) => (
        <Badge
          key={tag}
          variant="outline"
          className={cn(
            "max-w-full truncate font-normal",
            tagColorClasses[reference.getTagColor(projectId, tag)].badge,
          )}
        >
          {tag}
        </Badge>
      ))}
      {hidden > 0 && (
        <span className="text-xs text-muted-foreground tabular-nums">
          +{hidden}
        </span>
      )}
    </span>
  );
}

/** "Edit tags" button that opens the tag editor of the project. */
export function EditTagsButton({
  projectId,
  className,
}: {
  projectId: string;
  className?: string;
}) {
  const openEditor = useContext(TagEditorContext);
  if (!openEditor || !projectId) return null;
  return (
    <Button
      type="button"
      variant="ghost"
      size="sm"
      className={cn("text-muted-foreground", className)}
      onClick={() => openEditor(projectId)}
    >
      <PencilIcon data-icon="inline-start" />
      Edit tags
    </Button>
  );
}

/**
 * Picks the tags of a task from its project, as chips in a search box (the Department filter
 * of /filter/base). A name the search does not find can be created; it joins the
 * project (with the next color in turn) and the task. "Edit tags" under the list opens the editor.
 */
export function TaskTagsPicker({
  projectId,
  value,
  onChange,
  placeholder = "Add tags…",
  className,
  defaultOpen,
  autoFocus,
  onOpenChange,
  disabled,
}: {
  projectId: string;
  value: string[];
  onChange: (tags: string[]) => void;
  placeholder?: string;
  className?: string;
  defaultOpen?: boolean;
  autoFocus?: boolean;
  onOpenChange?: (open: boolean) => void;
  disabled?: boolean;
}) {
  const reference = useTaskReference();
  const openEditor = useContext(TagEditorContext);
  const tags = reference.getTagOptions(projectId);

  return (
    <ComboboxFilter
      multiple
      placeholder={placeholder}
      className={className}
      options={tags.map((tag) => ({
        value: tag.value,
        label: tag.label,
        color: tagColorClasses[tag.color].dot,
        chipClassName: tagColorClasses[tag.color].badge,
      }))}
      value={value}
      onValueChange={onChange}
      emptyMessage="No tags yet. Type a name to create one."
      defaultOpen={defaultOpen}
      autoFocus={autoFocus}
      onOpenChange={onOpenChange}
      disabled={disabled || !projectId}
      onCreate={(name) => {
        if (name.includes(",")) return;
        reference.addTag(projectId, name);
        onChange([...value, name]);
      }}
      createLabel={(name) =>
        name.includes(",")
          ? "A tag cannot contain a comma"
          : `Create tag “${name}”`
      }
      footer={
        openEditor && projectId ? (
          <Button
            type="button"
            variant="ghost"
            size="sm"
            className="w-full justify-start text-muted-foreground"
            onClick={() => openEditor(projectId)}
          >
            <PencilIcon data-icon="inline-start" />
            Edit tags
          </Button>
        ) : undefined
      }
    />
  );
}
