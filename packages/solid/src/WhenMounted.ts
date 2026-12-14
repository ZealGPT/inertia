import type { JSX } from "@solidjs/web";
import { createMemo, createSignal, isHydrating, onSettled } from "solid-js";
import { isServer } from "./reactive";

interface WhenMountedProps {
  children: JSX.Element | (() => JSX.Element);
  fallback?: JSX.Element | (() => JSX.Element);
}

const resolve = (slot: unknown): JSX.Element =>
  (typeof slot === "function" ? slot() : slot) as JSX.Element;

/**
 * Renders the fallback on the server and while hydrating, and the children everywhere
 * else. Solid evaluates JSX children lazily, so browser-only code can sit directly in
 * the children.
 */
export default function WhenMounted(props: WhenMountedProps): JSX.Element {
  const [mounted, setMounted] = createSignal(!isServer && !isHydrating(), {
    ownedWrite: true,
  });

  onSettled(() => {
    setMounted(true);
  });

  return createMemo(() =>
    mounted() ? resolve(props.children) : resolve(props.fallback),
  ) as unknown as JSX.Element;
}
