import { config as coreConfig } from "@inertiajs/core";
import type { SolidInertiaAppConfig } from "./types";

export { http, progress, router, socketId } from "@inertiajs/core";
export { default as App } from "./App";
export { default as createInertiaApp } from "./createInertiaApp";
export { default as Deferred } from "./Deferred";
export { default as Form, useFormContext } from "./Form";
export { default as Head } from "./Head";
export { default as InfiniteScroll } from "./InfiniteScroll";
export { resetLayoutProps, setLayoutProps } from "./layoutProps";
export { type InertiaLinkProps, default as Link } from "./Link";
export {
  type LayoutCallback,
  type SolidComponent as ResolvedComponent,
} from "./types";
export {
  type InertiaForm,
  type InertiaFormProps,
  type InertiaPrecognitiveFormProps,
  type SetDataAction,
  type SetDataByKeyValuePair,
  type SetDataByMethod,
  type SetDataByObject,
  default as useForm,
} from "./useForm";
export { default as useHttp } from "./useHttp";
export { default as usePage } from "./usePage";
export { default as usePoll } from "./usePoll";
export { default as usePrefetch } from "./usePrefetch";
export { type InertiaProp, default as useProp } from "./useProp";
export { default as useRemember } from "./useRemember";
export { default as WhenMounted } from "./WhenMounted";
export { default as WhenVisible } from "./WhenVisible";

export const config = coreConfig.extend<SolidInertiaAppConfig>();
