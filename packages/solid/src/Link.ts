import {
  type ActiveVisit,
  isUrlMethodPair,
  type LinkComponentBaseProps,
  type LinkPrefetchOption,
  mergeDataIntoQueryString,
  type Method,
  type PendingVisit,
  resolveUrlMethodPairComponent,
  router,
  shouldIntercept,
  shouldNavigate,
  type VisitOptions,
} from "@inertiajs/core";
import { Dynamic, type JSX, type ValidComponent } from "@solidjs/web";
import {
  createComponent,
  createMemo,
  createSignal,
  merge,
  omit,
  onCleanup,
  onSettled,
} from "solid-js";
import { config } from ".";

interface BaseInertiaLinkProps extends LinkComponentBaseProps {
  as?: ValidComponent;
  children?: JSX.Element;
  onClick?: (event: MouseEvent) => void;
}

export type InertiaLinkProps = BaseInertiaLinkProps &
  Omit<JSX.HTMLAttributes<HTMLElement>, keyof BaseInertiaLinkProps> &
  Omit<JSX.AnchorHTMLAttributes<HTMLElement>, keyof BaseInertiaLinkProps>;

const linkProps = [
  "as",
  "data",
  "href",
  "method",
  "preserveScroll",
  "preserveState",
  "preserveUrl",
  "replace",
  "only",
  "except",
  "headers",
  "queryStringArrayFormat",
  "async",
  "onClick",
  "onCancelToken",
  "onBefore",
  "onStart",
  "onProgress",
  "onFinish",
  "onCancel",
  "onSuccess",
  "onError",
  "onHttpException",
  "onNetworkError",
  "onFlash",
  "onPrefetching",
  "onPrefetched",
  "prefetch",
  "cacheFor",
  "cacheTags",
  "viewTransition",
  "component",
  "instant",
  "pageProps",
  "onMouseEnter",
  "onMouseLeave",
  "onMouseDown",
  "onMouseUp",
  "onKeyDown",
  "onKeyUp",
] as const;

// Solid event handlers are either a function or a `[handler, data]` tuple
function callHandler(handler: unknown, event: Event): void {
  if (typeof handler === "function") {
    handler(event);
  } else if (Array.isArray(handler) && typeof handler[0] === "function") {
    handler[0](handler[1], event);
  }
}

export default function Link(props: InertiaLinkProps): JSX.Element {
  const [inFlightCount, setInFlightCount] = createSignal(0);
  let hoverTimeout: ReturnType<typeof setTimeout> | undefined;

  const href = () => props.href ?? "";

  const method = createMemo<Method>(() => {
    const value = href();

    return isUrlMethodPair(value)
      ? value.method
      : ((props.method ?? "get").toLowerCase() as Method);
  });

  const resolvedComponent = () => {
    if (props.component) {
      return props.component;
    }

    const value = href();

    if (props.instant && isUrlMethodPair(value)) {
      return resolveUrlMethodPairComponent(value);
    }

    return null;
  };

  const as = createMemo<ValidComponent>(() => {
    const value = props.as ?? "a";

    if (typeof value !== "string" || value.toLowerCase() !== "a") {
      // Custom component or element
      return value;
    }

    return method() !== "get" ? "button" : "a";
  });

  const urlAndData = createMemo(() => {
    const value = href();

    return mergeDataIntoQueryString(
      method(),
      isUrlMethodPair(value) ? value.url : value,
      props.data ?? {},
      props.queryStringArrayFormat ?? "brackets",
    );
  });

  const url = () => urlAndData()[0];

  // The handlers below are bound once, so they read the latest props when they run
  const baseParams = (): VisitOptions => ({
    data: urlAndData()[1],
    method: method(),
    preserveScroll: props.preserveScroll ?? false,
    preserveState: props.preserveState ?? method() !== "get",
    preserveUrl: props.preserveUrl ?? false,
    replace: props.replace ?? false,
    only: props.only ?? [],
    except: props.except ?? [],
    headers: props.headers ?? {},
    async: props.async ?? false,
    component: resolvedComponent(),
    pageProps: props.pageProps ?? null,
  });

  const visitParams = (): VisitOptions => ({
    ...baseParams(),
    viewTransition: props.viewTransition ?? false,
    onCancelToken: (token) => props.onCancelToken?.(token),
    onBefore: (visit) => props.onBefore?.(visit),
    onStart(visit: PendingVisit) {
      setInFlightCount((count) => count + 1);
      props.onStart?.(visit);
    },
    onProgress: (progress) => props.onProgress?.(progress),
    onFinish(visit: ActiveVisit) {
      setInFlightCount((count) => count - 1);
      props.onFinish?.(visit);
    },
    onCancel: () => props.onCancel?.(),
    onSuccess: (page) => props.onSuccess?.(page),
    onError: (errors) => props.onError?.(errors),
    onHttpException: (response) => props.onHttpException?.(response),
    onNetworkError: (error) => props.onNetworkError?.(error),
    onFlash: (flash) => props.onFlash?.(flash),
  });

  const prefetchModes = createMemo<LinkPrefetchOption[]>(() => {
    const prefetch = props.prefetch ?? false;

    if (prefetch === true) {
      return ["hover"];
    }

    if (prefetch === false) {
      return [];
    }

    return Array.isArray(prefetch) ? prefetch : [prefetch];
  });

  const cacheForValue = () => {
    const cacheFor = props.cacheFor ?? 0;

    if (cacheFor !== 0) {
      // If they've provided a value, respect it
      return cacheFor;
    }

    const modes = prefetchModes();

    if (modes.length === 1 && modes[0] === "click") {
      // If they've only provided a prefetch mode of 'click',
      // we should only prefetch for the next request but not keep it around
      return 0;
    }

    // Otherwise, default to 30 seconds
    return config.get("prefetch.cacheFor");
  };

  const doPrefetch = () => {
    router.prefetch(
      url(),
      {
        ...baseParams(),
        onPrefetching: (visit) => props.onPrefetching?.(visit),
        onPrefetched: (response, visit) =>
          props.onPrefetched?.(response, visit),
      },
      { cacheFor: cacheForValue(), cacheTags: props.cacheTags ?? [] },
    );
  };

  // Reactive primitives are created on the server as well (where they never run), so
  // the server and the browser assign the same hydration ids to everything below
  onSettled(() => {
    if (prefetchModes().includes("mount")) {
      setTimeout(() => doPrefetch());
    }
  });

  onCleanup(() => clearTimeout(hoverTimeout));

  const prefetchesOn = (mode: LinkPrefetchOption) =>
    prefetchModes().includes(mode);
  // Hover wins when both are set, like the other adapters
  const prefetchesOnClick = () =>
    !prefetchesOn("hover") && prefetchesOn("click");

  const visit = () => router.visit(url(), visitParams());

  const handlers = {
    onClick: (event: MouseEvent) => {
      clearTimeout(hoverTimeout);
      props.onClick?.(event);

      if (!shouldIntercept(event)) {
        return;
      }

      event.preventDefault();

      if (!prefetchesOnClick()) {
        // With click prefetching the mouseup/keyup event handles the visit
        visit();
      }
    },
    onMouseEnter: (event: MouseEvent) => {
      callHandler(props.onMouseEnter, event);

      if (prefetchesOn("hover")) {
        hoverTimeout = setTimeout(
          () => doPrefetch(),
          config.get("prefetch.hoverDelay"),
        );
      }
    },
    onMouseLeave: (event: MouseEvent) => {
      callHandler(props.onMouseLeave, event);
      clearTimeout(hoverTimeout);
    },
    onMouseDown: (event: MouseEvent) => {
      callHandler(props.onMouseDown, event);

      if (prefetchesOnClick() && shouldIntercept(event)) {
        event.preventDefault();
        doPrefetch();
      }
    },
    onMouseUp: (event: MouseEvent) => {
      callHandler(props.onMouseUp, event);

      if (prefetchesOnClick() && shouldIntercept(event)) {
        event.preventDefault();
        visit();
      }
    },
    onKeyDown: (event: KeyboardEvent) => {
      callHandler(props.onKeyDown, event);

      if (prefetchesOnClick() && shouldNavigate(event)) {
        event.preventDefault();
        doPrefetch();
      }
    },
    onKeyUp: (event: KeyboardEvent) => {
      callHandler(props.onKeyUp, event);

      if (prefetchesOnClick() && shouldNavigate(event)) {
        event.preventDefault();
        visit();
      }
    },
  };

  const elementProps = {
    get component() {
      return as();
    },
    get type() {
      return as() === "button" ? "button" : (props as { type?: string }).type;
    },
    get href() {
      const value = as();

      return value === "a" || typeof value !== "string" ? url() : undefined;
    },
    get "data-loading"() {
      return inFlightCount() > 0 ? "" : undefined;
    },
  };

  return createComponent(
    Dynamic,
    merge(omit(props, ...linkProps), handlers, elementProps) as any,
  );
}
