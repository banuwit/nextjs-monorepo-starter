/** Query parameters by name; a list repeats the parameter, `null` leaves it out. */
export type UrlParams = Record<string, string | string[] | null>;

/** `search` with these parameters replaced; all others are kept. */
export function replaceParams(search: string, params: UrlParams) {
  const next = new URLSearchParams(search);
  for (const [key, value] of Object.entries(params)) {
    next.delete(key);
    for (const item of value === null ? [] : [value].flat())
      next.append(key, item);
  }
  const query = next.toString();
  return query && `?${query}`;
}

/** Only these parameters of `search`, in a comparable form. */
export function pickParams(search: string, keys: string[]) {
  const params = new URLSearchParams(search);
  return JSON.stringify(keys.map((key) => params.getAll(key)));
}

/** The value when it is one of `allowed`, otherwise `null`. Addresses are typed by anyone. */
export function oneOf<T extends string>(
  value: string | null,
  allowed: readonly T[],
) {
  return allowed.find((item) => item === value) ?? null;
}

const isDate = (value: string | null): value is string =>
  /^\d{4}-\d{2}-\d{2}$/.test(value ?? "") &&
  !Number.isNaN(Date.parse(value ?? ""));

/** Range of `?<name>From=yyyy-MM-dd&<name>To=yyyy-MM-dd`; anything else is no range. */
export function readDateRange(params: URLSearchParams, name: string) {
  const from = params.get(`${name}From`);
  const to = params.get(`${name}To`);
  return isDate(from) && isDate(to) && from <= to ? { from, to } : null;
}

/** Page number of `?page=`, from 1; anything else is page 1. */
export function readPage(params: URLSearchParams) {
  const page = Number(params.get("page"));
  return Number.isSafeInteger(page) && page > 0 ? page : 1;
}

export const pageParam = (page: number) => (page > 1 ? String(page) : null);
