import {
  isSameUrlWithoutQueryOrHash,
  partialReloadRequestsSomeProps,
  router,
} from "@inertiajs/core";
import type { JSX } from "@solidjs/web";
import { get } from "es-toolkit/compat";
import { createMemo, createSignal, onCleanup } from "solid-js";
import { isServer, renderSlot } from "./reactive";
import usePage from "./usePage";

interface DeferredSlotProps {
  /** Reactive, read it where it is used instead of destructuring. */
  readonly reloading: boolean;
}

interface DeferredProps {
  children: JSX.Element | ((props: DeferredSlotProps) => JSX.Element);
  rescue?: JSX.Element | ((props: DeferredSlotProps) => JSX.Element);
  fallback: JSX.Element | (() => JSX.Element);
  data: string | string[];
}

export default function Deferred(props: DeferredProps): JSX.Element {
  const page = usePage();
  const [reloading, setReloading] = createSignal(false, { ownedWrite: true });
  const activeReloads = new Set<object>();

  const keys = createMemo(() => {
    const data = props.data;

    if (!data) {
      throw new Error(
        "`<Deferred>` requires a `data` prop to be a string or array of strings",
      );
    }

    return Array.isArray(data) ? data : [data];
  });

  const listeners: VoidFunction[] = [];

  if (!isServer) {
    const removeStartListener = router.on("start", (e) => {
      const visit = e.detail.visit;

      if (
        visit.preserveState === true &&
        isSameUrlWithoutQueryOrHash(visit.url, window.location) &&
        partialReloadRequestsSomeProps(visit, keys())
      ) {
        activeReloads.add(visit);
        setReloading(true);
      }
    });

    const removeFinishListener = router.on("finish", (e) => {
      const visit = e.detail.visit;

      if (activeReloads.has(visit)) {
        activeReloads.delete(visit);
        setReloading(activeReloads.size > 0);
      }
    });

    listeners.push(removeStartListener, removeFinishListener);
  }

  onCleanup(() => {
    listeners.forEach((remove) => remove());
    activeReloads.clear();
  });

  const slotProps: DeferredSlotProps = {
    get reloading() {
      return reloading();
    },
  };

  // Which branch to show is memoized on its own, so the content is not re-created
  // every time a prop changes while the branch stays the same
  const state = createMemo<"loaded" | "rescued" | "pending">(() => {
    const rescuedKeys = new Set(page.rescuedProps);
    const hasRescuedProps = keys().some((key) => rescuedKeys.has(key));

    if (hasRescuedProps) {
      return props.rescue ? "rescued" : "pending";
    }

    return keys().every((key) => get(page.props, key) !== undefined)
      ? "loaded"
      : "pending";
  });

  return createMemo(() => {
    switch (state()) {
      case "loaded":
        return renderSlot(props.children, slotProps);
      case "rescued":
        return renderSlot(props.rescue, slotProps);
      default: {
        if (!props.fallback) {
          throw new Error("`<Deferred>` requires a `fallback` prop");
        }

        const fallback = props.fallback;

        return typeof fallback === "function" ? fallback() : fallback;
      }
    }
  }) as unknown as JSX.Element;
}
