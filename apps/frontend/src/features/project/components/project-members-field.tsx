import { Trash2Icon } from "lucide-react";

import { FormCombobox } from "@/components/form/form-combobox";
import { FormSelect } from "@/components/form/form-select";
import { PersonAvatar } from "@/components/person-avatar";
import { Button } from "@/components/ui/button";
import { projectPeople } from "@/mocks/task.mock";

import type { ProjectMember } from "../types/project";
import { assignedTaskCount } from "../utils/project-board";

/** Isian anggota di form project: pilih orang untuk menambah, lalu atur perannya. */
export function ProjectMembersField({
  projectId,
  members,
  onChange,
}: {
  /** Kosong untuk project baru. */
  projectId?: string;
  members: ProjectMember[];
  onChange: (members: ProjectMember[]) => void;
}) {
  const roles = [
    ...new Set([...projectPeople, ...members].map(({ role }) => role)),
  ].map((role) => ({ value: role, label: role }));
  const candidates = projectPeople
    .filter(({ label }) => !members.some((member) => member.label === label))
    .map(({ label, role }) => ({ value: label, label, description: role }));

  return (
    <section
      aria-labelledby="project-members-title"
      className="flex flex-col gap-3 border-t pt-5"
    >
      <h3 id="project-members-title" className="text-sm font-medium">
        Anggota ({members.length})
      </h3>
      {members.length > 0 && (
        <ul className="flex flex-col divide-y rounded-lg border">
          {members.map((member) => {
            const { label, role } = member;
            const taskCount = projectId
              ? assignedTaskCount(projectId, label)
              : 0;
            return (
              <li
                key={label}
                className="flex flex-wrap items-center gap-2 px-3 py-2"
              >
                <PersonAvatar name={label} size="sm" aria-hidden="true" />
                <span className="flex min-w-32 flex-1 flex-col text-sm">
                  <span className="truncate">{label}</span>
                  {taskCount > 0 && (
                    <span className="text-xs text-muted-foreground">
                      Memegang {taskCount} task
                    </span>
                  )}
                </span>
                <FormSelect
                  aria-label={`Peran ${label}`}
                  className="w-44"
                  options={roles}
                  value={role}
                  onValueChange={(next) =>
                    onChange(
                      members.map((item) =>
                        item === member ? { label, role: next } : item,
                      ),
                    )
                  }
                />
                <Button
                  type="button"
                  variant="ghost"
                  size="icon"
                  aria-label={
                    taskCount
                      ? `${label} tidak bisa dihapus, masih memegang ${taskCount} task`
                      : `Hapus ${label} dari anggota`
                  }
                  // Task di board harus tetap dipegang oleh anggota.
                  disabled={taskCount > 0}
                  onClick={() =>
                    onChange(members.filter((item) => item !== member))
                  }
                >
                  <Trash2Icon />
                </Button>
              </li>
            );
          })}
        </ul>
      )}
      <FormCombobox
        aria-label="Tambah anggota"
        options={candidates}
        value=""
        disabled={!candidates.length}
        placeholder={
          candidates.length
            ? "Tambah anggota…"
            : "Semua orang sudah ditambahkan"
        }
        searchPlaceholder="Cari nama atau peran…"
        emptyMessage="Orang tidak ditemukan."
        onValueChange={(name) => {
          const person = projectPeople.find(({ label }) => label === name);
          if (person) onChange([...members, person]);
        }}
      />
      {members.some(
        ({ label }) => projectId && assignedTaskCount(projectId, label),
      ) && (
        <p className="text-xs text-muted-foreground">
          Anggota yang masih memegang task tidak bisa dihapus.
        </p>
      )}
    </section>
  );
}
