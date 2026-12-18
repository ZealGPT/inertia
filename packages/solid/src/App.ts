import {
  createHeadManager,
  type HeadManagerOnUpdateCallback,
  type HeadManagerTitleCallback,
  isPropsObject,
  isPropsObjectOrCallback,
  type LayoutDefinition,
  normalizeLayouts,
  type Page,
  type PageProps,
  resolveServerHead,
  router,
  type ServerHeadOption,
} from '@inertiajs/core'
import type { JSX } from '@solidjs/web'
import { cloneDeep } from 'es-toolkit'
import {
  createComponent,
  createMemo,
  createSignal,
  createStore,
  flush,
  getOwner,
  merge,
  onCleanup,
  reconcile,
  runWithOwner,
  untrack,
} from 'solid-js'
import HeadContext from './HeadContext'
import { resetLayoutProps, store as layoutPropsStore } from './layoutProps'
import PageContext from './PageContext'
import { isServer } from './reactive'
import { type SolidComponent, type SolidPageHandlerArgs } from './types'

export interface InertiaAppProps<SharedProps extends PageProps = PageProps> {
  children?: (options: {
    Component: SolidComponent
    props: PageProps
    key: number | null
    /** Renders the page inside its layouts, the way the app does without a `children` callback. */
    renderPage: () => JSX.Element
  }) => JSX.Element
  initialPage: Page<SharedProps>
  initialComponent?: SolidComponent
  resolveComponent?: (name: string, page?: Page) => SolidComponent | Promise<SolidComponent>
  titleCallback?: HeadManagerTitleCallback
  onHeadUpdate?: HeadManagerOnUpdateCallback
  defaultLayout?: (name: string, page: Page) => unknown
  serverHead?: ServerHeadOption
}

export type InertiaApp = (props: InertiaAppProps<any>) => JSX.Element

type Current = {
  component: SolidComponent | null
  key: number | null
}

// One entry per component that gets rendered, outermost layout first and the page last
type ChainEntry = {
  component: SolidComponent
  key: number | null
  isPage: boolean
  name?: string
  props?: Record<string, unknown>
}

const emptyLayoutProps = {
  shared: {} as Record<string, unknown>,
  named: {} as Record<string, Record<string, unknown>>,
}

function isComponent(value: unknown): value is SolidComponent {
  return typeof value === 'function'
}

// Solid components and layout callbacks are both plain functions that take one argument,
// so they can't be told apart by their shape. Like the React adapter, a function without
// a prototype (an arrow function) assigned directly to `layout` is treated as a callback.
function isLayoutCallback(value: unknown): value is (props: PageProps) => unknown {
  return (
    typeof value === 'function' &&
    (value as Function).length <= 1 &&
    typeof (value as Function).prototype === 'undefined'
  )
}

function isRenderedOutput(value: unknown): boolean {
  if (typeof value === 'string') {
    return true
  }

  if (typeof Node !== 'undefined' && value instanceof Node) {
    return true
  }

  // Server-rendered JSX is an object that carries its HTML in `t`
  return typeof value === 'object' && value !== null && 't' in value && '$' in value
}

let routerIsInitialized = false
let swapComponent: (args: SolidPageHandlerArgs) => void = () => {}
let flashHandler: (flash: Page['flash']) => void = () => {}

export default function App<SharedProps extends PageProps = PageProps>(
  props: InertiaAppProps<SharedProps>,
): JSX.Element {
  // The app's own props are set once by createInertiaApp(), they are not reactive
  const { initialPage, initialComponent, resolveComponent, titleCallback, onHeadUpdate, defaultLayout, serverHead } =
    untrack(() => ({ ...props }))

  const renderChildren = untrack(() => props.children)

  // The page lives in a store so that a partial reload only updates the bindings
  // whose values really changed. The store works on its own copy, the router keeps
  // (and reuses) the original page objects.
  let latestPage = { ...initialPage, flash: initialPage.flash ?? {} } as Page
  const [page, setPage] = createStore<Page>(cloneDeep(latestPage))

  let currentKey: number | null = null
  let keyCounter = 0

  const [current, setCurrent] = createSignal<Current>(
    { component: initialComponent || null, key: currentKey },
    {
      ownedWrite: true,
      equals: (a, b) => a.component === b.component && a.key === b.key,
    },
  )

  const headManager = createHeadManager(
    isServer,
    (title: string) => (titleCallback ? titleCallback(title, latestPage) : title),
    onHeadUpdate || (() => {}),
    resolveServerHead(initialPage, serverHead),
  )

  swapComponent = ({ component, page: newPage, preserveState, initialRender }) => {
    if (initialRender) {
      // The initial page is already rendered by this component
      return
    }

    if (!preserveState) {
      resetLayoutProps()
      currentKey = ++keyCounter
    }

    latestPage = newPage

    setPage((state) => {
      reconcile(cloneDeep(newPage), 'id')(state)
    })

    setCurrent({ component, key: currentKey })

    // The router restores scroll positions and fires events right after the swap,
    // so the DOM has to be up to date by the time this returns
    flush()
  }

  flashHandler = (flash) => {
    latestPage = { ...latestPage, flash }

    setPage((state) => {
      state.flash = cloneDeep(flash)
    })
  }

  if (!routerIsInitialized) {
    router.init<SolidComponent>({
      initialPage,
      resolveComponent: resolveComponent!,
      swapComponent: async (args) => swapComponent(args),
      onFlash: (flash) => flashHandler(flash),
    })

    routerIsInitialized = true
  }

  const [layoutProps, setLayoutProps] = createSignal(emptyLayoutProps, {
    ownedWrite: true,
  })

  const listeners: VoidFunction[] = []

  if (!isServer) {
    setLayoutProps(() => layoutPropsStore.get())

    const syncServerHead = (event: { detail: { page: Page } }) => {
      headManager.updateServerHead(resolveServerHead(event.detail.page, serverHead))
    }

    listeners.push(
      layoutPropsStore.subscribe(() => setLayoutProps(() => layoutPropsStore.get())),
      router.on('navigate', syncServerHead),
      router.on('clientVisit', syncServerHead),
    )
  }

  onCleanup(() => listeners.forEach((remove) => remove()))

  const resolveLayouts = (component: SolidComponent): LayoutDefinition<SolidComponent>[] => {
    let effectiveLayout: unknown
    let callbackProps: Record<string, unknown> | null = null
    const layoutValue = component.layout

    if (isLayoutCallback(layoutValue)) {
      // Reading `page.props` inside the callback is tracked, the layouts are
      // resolved again when a prop the callback used changes
      const result = layoutValue(page.props)

      if (isRenderedOutput(result)) {
        throw new Error(
          '[Inertia] An arrow function assigned to `layout` is treated as a layout callback, but it returned rendered output. ' +
            'Declare the layout component with the `function` keyword, or wrap it in an array: `Page.layout = [Layout]`.',
        )
      }

      if (isPropsObjectOrCallback(result, isComponent)) {
        effectiveLayout = defaultLayout?.(page.component, page)
        callbackProps = result as Record<string, unknown>
      } else {
        effectiveLayout = result
      }
    } else if (isPropsObject(layoutValue, isComponent)) {
      effectiveLayout = defaultLayout?.(page.component, page)
      callbackProps = layoutValue as unknown as Record<string, unknown>
    } else {
      effectiveLayout = layoutValue ?? defaultLayout?.(page.component, page)
    }

    let layouts = normalizeLayouts<SolidComponent>(effectiveLayout, isComponent)

    if (callbackProps) {
      layouts = layouts.map((layout) => ({
        ...layout,
        props: { ...layout.props, ...callbackProps },
      }))
    }

    return layouts
  }

  const chain = createMemo<ChainEntry[]>(() => {
    const { component, key } = current()

    if (!component) {
      return []
    }

    return [
      ...resolveLayouts(component).map((layout) => ({
        component: layout.component,
        key: null,
        isPage: false,
        name: layout.name,
        // Static props from the layout definition, e.g. `[Layout, { title: 'Users' }]`
        props: layout.props,
      })),
      { component, key, isPage: true },
    ]
  })

  // Every level only re-renders when its own component (or the page key) changes. That
  // is what makes layouts persistent: navigating between two pages that share a layout
  // replaces the page, the layout instance and its state stay mounted.
  const renderLevel = (index: number): JSX.Element => {
    const entry = createMemo(() => chain()[index] as ChainEntry | undefined, {
      equals: (a, b) => a?.component === b?.component && a?.key === b?.key && a?.isPage === b?.isPage,
    })

    return createMemo(() => {
      const resolved = entry()

      if (!resolved) {
        return null
      }

      return untrack(() => {
        if (resolved.isPage) {
          return createComponent(resolved.component, page.props)
        }

        return createComponent(
          resolved.component,
          merge(
            page.props,
            () => chain()[index]?.props ?? {},
            () => layoutProps().shared,
            () => (resolved.name ? layoutProps().named[resolved.name] || {} : {}),
            {
              get children() {
                return renderLevel(index + 1)
              },
            },
          ),
        )
      })
    }) as unknown as JSX.Element
  }

  const renderCustom = (render: NonNullable<InertiaAppProps['children']>): JSX.Element => {
    // The default tree is created once, under an owner that outlives the callback, so
    // layouts stay persistent when the callback runs again for the next page
    const owner = getOwner()
    let pageTree: JSX.Element | undefined

    const renderPage = () => (pageTree ??= runWithOwner(owner, () => renderLevel(0)))

    return createMemo(() => {
      const { component, key } = current()

      if (!component) {
        return null
      }

      return untrack(() => render({ Component: component, props: page.props, key, renderPage }))
    }) as unknown as JSX.Element
  }

  return createComponent(HeadContext, {
    value: headManager,
    get children() {
      return createComponent(PageContext, {
        value: page,
        get children() {
          return renderChildren ? renderCustom(renderChildren) : renderLevel(0)
        },
      })
    },
  })
}
