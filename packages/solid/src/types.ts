import {
  type LayoutCallbackReturn,
  type PageHandler,
  type SharedPageProps,
} from "@inertiajs/core";
import type { JSX } from "@solidjs/web";
import type { Component } from "solid-js";

export type LayoutComponent = Component<any>;
export type LayoutCallback = (
  props: SharedPageProps & Record<string, any>,
) => LayoutCallbackReturn<LayoutComponent>;

export type SolidComponent = Component<any> & {
  layout?: LayoutCallbackReturn<LayoutComponent> | LayoutCallback;
};

export type SolidPageHandlerArgs = Parameters<PageHandler<SolidComponent>>[0];

// Reserved for adapter-specific config, kept for parity with the other adapters
// eslint-disable-next-line @typescript-eslint/no-empty-object-type
export type SolidInertiaAppConfig = {};

export type Slot<TProps = void> =
  | JSX.Element
  | ((props: TProps) => JSX.Element);
