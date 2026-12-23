import { usePathname, useSearchParams } from "next/navigation";
import { useEffect, useEffectEvent, useRef, useState } from "react";

import { pickParams, replaceParams, type UrlParams } from "@/utils/url-params";

/**
 * State that is also kept in the address, so reload, Back, and shared links restore it. Changes
 * replace the current history entry, without a request to the server.
 *
 * `format` must always return every parameter it owns (`null` when at its default); `parse` must
 * validate, as an address can hold anything. `version` goes up when the address changed from
 * elsewhere (Back, a link to the same page): use it as `key` for uncontrolled children.
 */
export function useUrlState<T>({
  parse,
  format,
  enabled = true,
}: {
  parse: (params: URLSearchParams) => T;
  format: (value: T) => UrlParams;
  /** `false` keeps the state out of the address, e.g. for several lists on one page. */
  enabled?: boolean;
}) {
  const params = useSearchParams();
  const pathname = usePathname();
  const [state, setState] = useState(() => ({
    value: parse(new URLSearchParams(enabled ? params : undefined)),
    version: 0,
  }));
  // Our parameters as last read or written, to tell our own changes from others.
  const known = useRef<string | null>(null);

  const syncFromUrl = useEffectEvent(() => {
    const { search } = window.location;
    if (window.location.pathname !== pathname) return;
    const current = pickParams(search, Object.keys(format(state.value)));
    const changed = known.current !== null && known.current !== current;
    known.current = current;
    if (changed)
      setState(({ version }) => ({
        value: parse(new URLSearchParams(search)),
        version: version + 1,
      }));
  });
  useEffect(() => {
    if (enabled) syncFromUrl();
  }, [enabled, params]);

  function setValue(value: T) {
    setState((current) => ({ ...current, value }));
    const { pathname: path, search, hash } = window.location;
    if (!enabled || path !== pathname) return;
    const next = format(value);
    const nextSearch = replaceParams(search, next);
    if (nextSearch !== search) {
      try {
        window.history.replaceState(
          // Keeps marks such as `crudPanel`. With `__NA` set, Next.js would ignore the change.
          { ...window.history.state, __NA: undefined },
          "",
          path + nextSearch + hash,
        );
      } catch {
        // Safari limits how often the address may change; the state itself still applies.
        return;
      }
    }
    known.current = pickParams(nextSearch, Object.keys(next));
  }

  return [state.value, setValue, state.version] as const;
}
