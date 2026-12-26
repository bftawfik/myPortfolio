/**
 * Pure functional composition & curried helper primitives.
 * All functions are referentially transparent and side-effect free.
 */

export const identity = <T>(value: T): T => value;

export function pipe<A, B>(value: A, fn1: (a: A) => B): B;
export function pipe<A, B, C>(value: A, fn1: (a: A) => B, fn2: (b: B) => C): C;
export function pipe<A, B, C, D>(
  value: A,
  fn1: (a: A) => B,
  fn2: (b: B) => C,
  fn3: (c: C) => D,
): D;
export function pipe(
  value: unknown,
  ...fns: ReadonlyArray<(arg: unknown) => unknown>
): unknown {
  return fns.reduce((acc, fn) => fn(acc), value);
}

export const joinClasses = (
  ...classes: ReadonlyArray<string | false | null | undefined>
): string => classes.filter((cls): cls is string => Boolean(cls)).join(" ");

export const moduloWrap = (index: number, length: number): number =>
  length <= 0 ? 0 : ((index % length) + length) % length;

export const take =
  <T>(count: number) =>
  (items: readonly T[]): readonly T[] =>
    items.slice(0, Math.max(0, count));

export const propEquals =
  <T, K extends keyof T>(key: K, expected: T[K]) =>
  (item: T): boolean =>
    item[key] === expected;
