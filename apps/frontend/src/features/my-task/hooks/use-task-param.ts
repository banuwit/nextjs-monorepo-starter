import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { useEffect, useEffectEvent } from "react";

/**
 * Opens the task named in the address (`?task=<id>`), used by links from My Dashboard. The
 * parameter is removed right after, so closing the panel does not reopen it.
 */
export function useTaskParam(open: (id: string) => void) {
  const id = useSearchParams().get("task");
  const pathname = usePathname();
  const router = useRouter();
  const openTask = useEffectEvent(open);

  useEffect(() => {
    if (!id) return;
    openTask(id);
    router.replace(pathname, { scroll: false });
  }, [id, pathname, router]);
}
