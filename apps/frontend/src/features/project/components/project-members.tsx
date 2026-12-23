import { PersonAvatar } from "@/components/person-avatar";
import { AvatarGroup, AvatarGroupCount } from "@/components/ui/avatar";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip";

import type { ProjectMember } from "../types/project";

/** Anggota yang tampil sebagai avatar; sisanya dihitung. */
const MEMBER_LIMIT = 4;

/** Avatar bertumpuk; nama dan peran tampil saat disorot. */
export function ProjectMemberAvatars({
  members,
}: {
  members: ProjectMember[];
}) {
  if (!members.length) return null;
  const hidden = members.slice(MEMBER_LIMIT);

  return (
    <AvatarGroup
      role="img"
      aria-label={`${members.length} anggota: ${members.map(({ label }) => label).join(", ")}`}
      className="relative z-10 shrink-0 -space-x-1"
    >
      {members.slice(0, MEMBER_LIMIT).map(({ label, role }) => (
        <Tooltip key={label}>
          <TooltipTrigger
            render={
              <PersonAvatar name={label} size="sm" className="bg-background" />
            }
          />
          <TooltipContent>
            {label} · {role}
          </TooltipContent>
        </Tooltip>
      ))}
      {hidden.length > 0 && (
        <Tooltip>
          <TooltipTrigger
            render={<AvatarGroupCount>+{hidden.length}</AvatarGroupCount>}
          />
          <TooltipContent className="flex-col items-start">
            {hidden.map(({ label, role }) => (
              <span key={label}>
                {label} · {role}
              </span>
            ))}
          </TooltipContent>
        </Tooltip>
      )}
    </AvatarGroup>
  );
}

export function ProjectMemberList({ members }: { members: ProjectMember[] }) {
  return (
    <div className="flex flex-col gap-3">
      <h3 className="text-sm font-medium">Anggota ({members.length})</h3>
      {members.length ? (
        <ul className="flex flex-col gap-3">
          {members.map(({ label, role }) => (
            <li key={label} className="flex min-w-0 items-center gap-2 text-sm">
              <PersonAvatar name={label} size="sm" aria-hidden="true" />
              <span className="truncate">{label}</span>
              <span className="ms-auto shrink-0 text-xs text-muted-foreground">
                {role}
              </span>
            </li>
          ))}
        </ul>
      ) : (
        <p className="text-sm text-muted-foreground">Belum ada anggota.</p>
      )}
    </div>
  );
}
