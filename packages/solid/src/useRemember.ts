import { router } from "@inertiajs/core";
import { type Accessor } from "solid-js";
import { createCell } from "./reactive";

export type RememberSetter<State> = (
  value: State | ((previous: State) => State),
) => void;

/**
 * A signal whose value is saved in the history state, so it is restored when the
 * user navigates back to the page.
 */
export default function useRemember<State>(
  initialState: State,
  key?: string,
): [Accessor<State>, RememberSetter<State>] {
  const restored = router.restore(key) as State | undefined;
  const state = createCell<State>(
    restored !== undefined ? restored : initialState,
  );

  const setState: RememberSetter<State> = (value) => {
    const next =
      typeof value === "function"
        ? (value as (previous: State) => State)(state.peek())
        : value;

    state.set(next);
    router.remember(next, key);
  };

  if (restored === undefined && typeof window !== "undefined") {
    router.remember(initialState, key);
  }

  return [state, setState];
}
