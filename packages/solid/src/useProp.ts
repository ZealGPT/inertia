import { propRefreshes } from "@inertiajs/core";
import { get } from "es-toolkit/compat";
import { createMemo, createSignal, onCleanup } from "solid-js";
import { isServer } from "./reactive";
import usePage from "./usePage";

export interface InertiaProp<T> {
  readonly value: T | undefined;
  readonly loading: boolean;
  readonly loaded: boolean;
}

/**
 * Reads a single page prop (dot notation is supported) together with its loading
 * state. The returned object is reactive, don't destructure it.
 */
export default function useProp<T = unknown>(name: string): InertiaProp<T> {
  const page = usePage();
  const value = createMemo(() => get(page.props, name) as T | undefined);
  const [loading, setLoading] = createSignal(false, { ownedWrite: true });

  let removeListener: VoidFunction = () => {};

  if (!isServer) {
    setLoading(propRefreshes.isRefreshing(name));

    removeListener = propRefreshes.onChange(() =>
      setLoading(propRefreshes.isRefreshing(name)),
    );
  }

  onCleanup(() => removeListener());

  return {
    get value() {
      return value();
    },
    get loading() {
      return loading();
    },
    get loaded() {
      return value() !== undefined;
    },
  };
}
