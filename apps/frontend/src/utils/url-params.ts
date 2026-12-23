/** Query parameters by name; `null` leaves the parameter out. */
export type UrlParams = Record<string, string | null>;

/** `search` with these parameters replaced; all others are kept. */
export function replaceParams(search: string, params: UrlParams) {
  const next = new URLSearchParams(search);
  for (const [key, value] of Object.entries(params)) {
    if (value === null) next.delete(key);
    else next.set(key, value);
  }
  const query = next.toString();
  return query && `?${query}`;
}

/** Only these parameters of `search`, in a comparable form. */
export function pickParams(search: string, keys: string[]) {
  const params = new URLSearchParams(search);
  return JSON.stringify(keys.map((key) => params.get(key)));
}

/** The value when it is one of `allowed`, otherwise `null`. Addresses are typed by anyone. */
export function oneOf<T extends string>(
  value: string | null,
  allowed: readonly T[],
) {
  return allowed.find((item) => item === value) ?? null;
}

/** Page number of `?page=`, from 1; anything else is page 1. */
export function readPage(params: URLSearchParams) {
  const page = Number(params.get("page"));
  return Number.isSafeInteger(page) && page > 0 ? page : 1;
}

export const pageParam = (page: number) => (page > 1 ? String(page) : null);
