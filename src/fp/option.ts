/**
 * Lightweight Option type and safe boundary wrappers to isolate nullable
 * values and potentially throwing host APIs (e.g., localStorage, clipboard).
 */

export type Option<T> =
  | { readonly kind: "some"; readonly value: T }
  | { readonly kind: "none" };

export const some = <T>(value: T): Option<T> => ({ kind: "some", value });

export const none = <T = never>(): Option<T> => ({ kind: "none" });

export const fromNullable = <T>(value: T | null | undefined): Option<T> =>
  value === null || value === undefined ? none() : some(value);

export const mapOption = <A, B>(
  opt: Option<A>,
  fn: (value: A) => B,
): Option<B> => (opt.kind === "some" ? some(fn(opt.value)) : none());

export const flatMapOption = <A, B>(
  opt: Option<A>,
  fn: (value: A) => Option<B>,
): Option<B> => (opt.kind === "some" ? fn(opt.value) : none());

export const getOrElse = <T>(opt: Option<T>, fallback: T): T =>
  opt.kind === "some" ? opt.value : fallback;

export const tryCatchOption = <T>(thunk: () => T): Option<T> => {
  try {
    return fromNullable(thunk());
  } catch {
    return none();
  }
};
