import type { JSX } from "@solidjs/web";
import { createSignal, getObserver } from "solid-js";

/**
 * A signal with a synchronous mirror.
 *
 * Solid 2 batches writes, so reading a signal right after writing it returns the
 * previous value until the next flush. Inertia's imperative APIs (`form.setData()`
 * followed by `form.post()`, chained `clearErrors().setError()`) need to read their
 * own writes immediately, so every write lands in a plain variable first.
 */
export interface Cell<T> {
  /**
   * Inside a reactive scope (JSX, memos, effects) this is a normal tracked read. Anywhere
   * else, like an event handler or a visit callback, it returns the latest written value.
   */
  (): T;
  /** The latest written value, never tracked. */
  peek(): T;
  set(value: T): void;
}

export function createCell<T>(initial: T): Cell<T> {
  let current = initial;
  // Internal state, written from router callbacks as well as from user code that
  // may run inside a component body (e.g. `setLayoutProps()` during setup)
  const [read, write] = createSignal<T>(initial as Exclude<T, Function>, {
    ownedWrite: true,
  });

  const cell = (() => (getObserver() ? read() : current)) as Cell<T>;
  cell.peek = () => current;
  cell.set = (value: T) => {
    current = value;
    write(() => value as Exclude<T, Function>);
  };

  return cell;
}

/** Resolves a slot that is either JSX or a function that receives slot props. */
export function renderSlot<TProps>(slot: unknown, props: TProps): JSX.Element {
  // Zero-argument functions are Solid accessors (reactive children), anything that
  // declares a parameter is a render function that wants the slot props
  if (typeof slot === "function" && slot.length > 0) {
    return (slot as (props: TProps) => JSX.Element)(props);
  }

  return slot as JSX.Element;
}

export const isServer = typeof window === "undefined";
