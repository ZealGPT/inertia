import { router, type VisitOptions } from "@inertiajs/core";
import { getOwner, onCleanup } from "solid-js";
import { createCell, isServer } from "./reactive";

export default function usePrefetch(options: VisitOptions = {}): {
  readonly lastUpdatedAt: number | null;
  readonly isPrefetching: boolean;
  readonly isPrefetched: boolean;
  flush: () => void;
} {
  const cached = isServer
    ? null
    : router.getCached(window.location.pathname, options);
  const inFlight = isServer
    ? null
    : router.getPrefetching(window.location.pathname, options);

  const lastUpdatedAt = createCell<number | null>(
    cached?.staleTimestamp || null,
  );
  const isPrefetching = createCell(inFlight !== null);
  const isPrefetched = createCell(cached !== null);

  if (!isServer) {
    const removePrefetchingListener = router.on("prefetching", (e) => {
      if (e.detail.visit.url.pathname === window.location.pathname) {
        isPrefetching.set(true);
      }
    });

    const removePrefetchedListener = router.on("prefetched", (e) => {
      if (e.detail.visit.url.pathname === window.location.pathname) {
        isPrefetching.set(false);
        isPrefetched.set(true);
        lastUpdatedAt.set(e.detail.fetchedAt);
      }
    });

    if (getOwner()) {
      onCleanup(() => {
        removePrefetchedListener();
        removePrefetchingListener();
      });
    }
  }

  return {
    get lastUpdatedAt() {
      return lastUpdatedAt();
    },
    get isPrefetching() {
      return isPrefetching();
    },
    get isPrefetched() {
      return isPrefetched();
    },
    flush: () => router.flush(window.location.pathname, options),
  };
}
