import { type ReloadOptions, router } from "@inertiajs/core";
import { Dynamic, type JSX } from "@solidjs/web";
import { get } from "es-toolkit/compat";
import { createComponent, createEffect, createMemo, onCleanup } from "solid-js";
import { createCell, renderSlot } from "./reactive";
import usePage from "./usePage";

interface WhenVisibleSlotProps {
  /** Reactive, read it where it is used instead of destructuring. */
  readonly fetching: boolean;
}

interface WhenVisibleProps {
  children?: JSX.Element | ((props: WhenVisibleSlotProps) => JSX.Element);
  fallback?: JSX.Element | (() => JSX.Element);
  data?: string | string[];
  params?: ReloadOptions;
  buffer?: number;
  as?: string;
  always?: boolean;
}

export default function WhenVisible(props: WhenVisibleProps): JSX.Element {
  const page = usePage();

  const keys = createMemo(() => {
    const data = props.data;

    return data ? (Array.isArray(data) ? data : [data]) : [];
  });

  const propsAreLoaded = () =>
    keys().length > 0 &&
    keys().every((key) => get(page.props, key) !== undefined);

  const loaded = createCell(propsAreLoaded());
  const fetching = createCell(false);
  let element: HTMLElement | undefined;
  let observer: IntersectionObserver | null = null;

  const getReloadParams = (): Partial<ReloadOptions> => {
    const reloadParams: Partial<ReloadOptions> = {
      preserveErrors: true,
      ...props.params,
    };

    if (props.data) {
      reloadParams.only = keys();
    }

    return reloadParams;
  };

  const registerObserver = () => {
    observer?.disconnect();

    if (!element) {
      return;
    }

    observer = new IntersectionObserver(
      (entries) => {
        if (!entries[0].isIntersecting) {
          return;
        }

        if (fetching.peek()) {
          return;
        }

        if (!props.always && loaded.peek()) {
          return;
        }

        fetching.set(true);

        const reloadParams = getReloadParams();

        router.reload({
          ...reloadParams,
          onStart: (e) => {
            fetching.set(true);
            reloadParams.onStart?.(e);
          },
          onFinish: (e) => {
            loaded.set(true);
            fetching.set(false);
            reloadParams.onFinish?.(e);

            if (!props.always) {
              observer?.disconnect();
            }
          },
        });
      },
      {
        rootMargin: `${props.buffer || 0}px`,
      },
    );

    observer.observe(element);
  };

  // Keep `loaded` in sync when the props arrive (or disappear) through another visit
  createEffect(
    () => (keys().length > 0 ? propsAreLoaded() : null),
    (value) => {
      if (value !== null) {
        loaded.set(value);
      }
    },
  );

  createEffect(
    () => [props.always ?? false, loaded(), props.buffer] as const,
    ([always, isLoaded]) => {
      if (isLoaded && !always) {
        observer?.disconnect();

        return;
      }

      registerObserver();
    },
  );

  onCleanup(() => observer?.disconnect());

  const slotProps: WhenVisibleSlotProps = {
    get fetching() {
      return fetching();
    },
  };

  const content = createMemo(() => {
    if (loaded()) {
      return renderSlot(props.children, slotProps);
    }

    const fallback = props.fallback;

    return typeof fallback === "function" ? fallback() : (fallback ?? null);
  });

  const showWrapper = createMemo(() => (props.always ?? false) || !loaded());

  return createMemo(() => {
    if (!showWrapper()) {
      return content();
    }

    return createComponent(Dynamic, {
      get component() {
        return props.as ?? "div";
      },
      ref: (el: HTMLElement) => (element = el),
      get children() {
        return content();
      },
    } as any);
  }) as unknown as JSX.Element;
}
