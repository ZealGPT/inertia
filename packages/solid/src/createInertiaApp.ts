/// <reference path="./env.d.ts" />
import {
  buildSSRBody,
  configureLive,
  type CreateInertiaAppOptions,
  type CreateInertiaAppOptionsForCSR,
  type CreateInertiaAppOptionsForSSR,
  exposeInterceptors,
  getInitialPageFromDOM,
  http as httpModule,
  type InertiaAppSSRResponse,
  type LiveAppOption,
  type Page,
  type PageProps,
  router,
  setupProgress,
  type SharedPageProps,
} from "@inertiajs/core";
import {
  generateHydrationScript,
  hydrate,
  type JSX,
  render as renderToDOM,
  renderToString,
} from "@solidjs/web";
import { createComponent } from "solid-js";
import App, { type InertiaApp, type InertiaAppProps } from "./App";
import { config } from "./index";
import { isServer } from "./reactive";
import { type SolidComponent, type SolidInertiaAppConfig } from "./types";

export type SetupOptions<ElementType, SharedProps extends PageProps> = {
  el: ElementType;
  App: InertiaApp;
  props: InertiaAppProps<SharedProps>;
};

type ComponentResolver = (
  name: string,
  page?: Page<SharedPageProps>,
) =>
  | SolidComponent
  | Promise<SolidComponent>
  | { default: SolidComponent }
  | Promise<{ default: SolidComponent }>;

// Solid has no element objects, a tree is described by a function that creates it
type AppFactory = () => JSX.Element;

type SolidWithApp<SharedProps extends PageProps> = (
  app: AppFactory,
  options: { ssr: boolean; page: Page<SharedProps> },
) => JSX.Element;

type RenderToString = (app: AppFactory) => string;

type InertiaAppOptionsForCSR<SharedProps extends PageProps> =
  CreateInertiaAppOptionsForCSR<
    SharedProps,
    ComponentResolver,
    SetupOptions<HTMLElement, SharedProps>,
    void,
    SolidInertiaAppConfig
  > &
    LiveAppOption & {
      withApp?: never;
    };

type InertiaAppOptionsForSSR<SharedProps extends PageProps> =
  CreateInertiaAppOptionsForSSR<
    SharedProps,
    ComponentResolver,
    SetupOptions<null, SharedProps>,
    AppFactory,
    SolidInertiaAppConfig
  > & {
    render: RenderToString;
    withApp?: never;
    // Live props only run in the browser, so a server entry has nothing to
    // configure. `never` rather than omission keeps the union destructurable.
    live?: never;
  };

type InertiaAppOptionsAuto<SharedProps extends PageProps> = Omit<
  CreateInertiaAppOptions<
    ComponentResolver,
    SetupOptions<HTMLElement | null, SharedProps>,
    AppFactory | void,
    SolidInertiaAppConfig
  >,
  "setup"
> &
  LiveAppOption & {
    page?: Page<SharedProps>;
    render?: undefined;
  } & (
    | { setup?: undefined; withApp?: SolidWithApp<SharedProps> }
    | {
        setup: (
          options: SetupOptions<HTMLElement | null, SharedProps>,
        ) => AppFactory | void;
        withApp?: never;
      }
  );

type RenderFunction<SharedProps extends PageProps> = (
  page: Page<SharedProps>,
  renderToString?: RenderToString,
) => Promise<InertiaAppSSRResponse>;

export default async function createInertiaApp<
  SharedProps extends PageProps = PageProps & SharedPageProps,
>(options: InertiaAppOptionsForCSR<SharedProps>): Promise<void>;
export default async function createInertiaApp<
  SharedProps extends PageProps = PageProps & SharedPageProps,
>(
  options: InertiaAppOptionsForSSR<SharedProps>,
): Promise<InertiaAppSSRResponse>;
export default async function createInertiaApp<
  SharedProps extends PageProps = PageProps & SharedPageProps,
>(
  options?: InertiaAppOptionsAuto<SharedProps>,
): Promise<void | RenderFunction<SharedProps>>;
export default async function createInertiaApp<
  SharedProps extends PageProps = PageProps & SharedPageProps,
>(
  {
    id = "app",
    resolve,
    setup,
    title,
    progress = {},
    page,
    render,
    defaults = {},
    nonce,
    http,
    layout,
    live,
    serverHead,
    withApp,
    dev = !!import.meta.env?.DEV,
  }:
    | InertiaAppOptionsForCSR<SharedProps>
    | InertiaAppOptionsForSSR<SharedProps>
    | InertiaAppOptionsAuto<SharedProps> = {} as InertiaAppOptionsAuto<SharedProps>,
): Promise<InertiaAppSSRResponse | RenderFunction<SharedProps> | void> {
  config.replace(defaults);

  if (nonce) {
    config.set("nonce", nonce);
  }

  if (http) {
    httpModule.setClient(http);
  }

  if (live) {
    configureLive(live);
  }

  if (dev) {
    exposeInterceptors();
  }

  const resolveComponent = (name: string, page?: Page) =>
    Promise.resolve(resolve!(name, page)).then((module) => {
      return ((module as { default?: SolidComponent }).default ||
        module) as SolidComponent;
    });

  // The server-rendered markup only becomes interactive when Solid's hydration
  // bootstrap script is in the document, so it ships with the head elements
  const hydrationScript = () =>
    generateHydrationScript(nonce ? { nonce } : undefined);

  // SSR render function factory - when on server without page/render, return a render function
  // This is used by the Vite plugin's SSR transform
  if (isServer && !page && !render) {
    return async (
      page: Page<SharedProps>,
      renderApp: RenderToString = renderToString,
    ) => {
      let head: string[] = [];

      const initialComponent = await resolveComponent(page.component, page);

      const props: InertiaAppProps<SharedProps> = {
        initialPage: page,
        initialComponent,
        resolveComponent,
        titleCallback: title,
        onHeadUpdate: (elements: string[]) => (head = elements),
        defaultLayout: layout,
        serverHead,
      };

      let app: AppFactory;

      if (setup) {
        app = (
          setup as (options: SetupOptions<null, SharedProps>) => AppFactory
        )({
          el: null,
          App,
          props,
        });
      } else {
        const inertiaApp: AppFactory = () => createComponent(App, props);

        app = withApp
          ? () => withApp(inertiaApp, { ssr: true, page })
          : inertiaApp;
      }

      const html = renderApp(app);
      const body = buildSSRBody(id, page, html);

      return { head: [...head, hydrationScript()], body };
    };
  }

  const initialPage = page || getInitialPageFromDOM<Page<SharedProps>>(id)!;

  let head: string[] = [];

  const app = await Promise.all([
    resolveComponent(initialPage.component, initialPage),
    router.decryptHistory().catch(() => {}),
  ]).then(([initialComponent]) => {
    const props: InertiaAppProps<SharedProps> = {
      initialPage,
      initialComponent,
      resolveComponent,
      titleCallback: title,
      onHeadUpdate: isServer
        ? (elements: string[]) => (head = elements)
        : undefined,
      defaultLayout: layout,
      serverHead,
    };

    if (isServer) {
      return (
        setup as (options: SetupOptions<null, SharedProps>) => AppFactory
      )({
        el: null,
        App,
        props,
      });
    }

    const el = document.getElementById(id)!;

    if (setup) {
      return (
        setup as (options: SetupOptions<HTMLElement, SharedProps>) => void
      )({
        el,
        App,
        props,
      });
    }

    const inertiaApp: AppFactory = () => createComponent(App, props);
    const appFactory: AppFactory = withApp
      ? () => withApp(inertiaApp, { ssr: false, page: initialPage })
      : inertiaApp;

    if (el.hasAttribute("data-server-rendered")) {
      hydrate(appFactory, el);
    } else {
      renderToDOM(appFactory, el);
    }
  });

  if (!isServer && progress) {
    setupProgress(progress);
  }

  if (isServer && render && app) {
    const html = render(app);
    const body = buildSSRBody(id, initialPage, html);

    return { head: [...head, hydrationScript()], body };
  }
}
