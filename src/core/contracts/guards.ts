export type Guard<T> = (value: unknown) => value is T;
export const text: Guard<string> = (v): v is string => typeof v === "string";
export const flag: Guard<boolean> = (v): v is boolean => typeof v === "boolean";
export const number: Guard<number> = (v): v is number =>
  typeof v === "number" && Number.isFinite(v) && v >= 0;
export const count: Guard<number> = (v): v is number => number(v) && Number.isSafeInteger(v);
export const positive: Guard<number> = (v): v is number => count(v) && v > 0;
export const timestamp: Guard<string> = (v): v is string =>
  text(v) && Number.isFinite(Date.parse(v));
export const record: Guard<Record<string, unknown>> = (v): v is Record<string, unknown> =>
  v !== null &&
  typeof v === "object" &&
  (Object.getPrototypeOf(v) === Object.prototype || Object.getPrototypeOf(v) === null);

export function oneOf<const T extends string>(...values: T[]): Guard<T> {
  const allowed = new Set<string>(values);
  return (v): v is T => text(v) && allowed.has(v);
}

export function list<T>(guard: Guard<T>, limit = 200_000): Guard<T[]> {
  return (v): v is T[] => Array.isArray(v) && v.length <= limit && v.every(guard);
}
export function optional<T>(guard: Guard<T>): Guard<T | undefined> {
  return (v): v is T | undefined => v === undefined || guard(v);
}
export function nullable<T>(guard: Guard<T>): Guard<T | null> {
  return (v): v is T | null => v === null || guard(v);
}
export function dictionary<T>(guard: Guard<T>): Guard<Record<string, T>> {
  return (v): v is Record<string, T> =>
    record(v) && Object.entries(v).every(([k, value]) => k !== "__proto__" && guard(value));
}
export function fields<T>(rules: { [K in keyof T]-?: Guard<T[K]> }): Guard<T> {
  const validators: [string, Guard<unknown>][] = Object.entries(rules);
  return (v): v is T =>
    record(v) &&
    Object.keys(v).every((k) => Object.prototype.hasOwnProperty.call(rules, k)) &&
    validators.every(([k, guard]) => guard(v[k]));
}
