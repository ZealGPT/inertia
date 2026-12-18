import {
  getScrollableParent,
  type InfiniteScrollActionSlotProps,
  type InfiniteScrollComponentBaseProps,
  type InfiniteScrollRef,
  type InfiniteScrollSlotProps,
  type ReloadOptions,
  useInfiniteScroll,
  type UseInfiniteScrollProps,
} from '@inertiajs/core'
import { Dynamic, type JSX } from '@solidjs/web'
import { createComponent, createEffect, createMemo, createSignal, flush, merge, omit, untrack } from 'solid-js'
import { renderSlot } from './reactive'
import usePage from './usePage'

// A CSS selector, an element, or an accessor that returns the element
type ElementReference = string | HTMLElement | (() => HTMLElement | null | undefined)

const resolveHTMLElement = (value: ElementReference | undefined, fallback: HTMLElement | null): HTMLElement | null => {
  if (!value) {
    return fallback
  }

  if (typeof value === 'function') {
    return value() ?? null
  }

  if (typeof value === 'string') {
    return document.querySelector(value) as HTMLElement | null
  }

  return value
}

type ActionSlot = JSX.Element | ((props: InfiniteScrollActionSlotProps) => JSX.Element)

interface ComponentProps
  extends
    InfiniteScrollComponentBaseProps,
    Omit<JSX.HTMLAttributes<HTMLElement>, keyof InfiniteScrollComponentBaseProps | 'children' | 'ref'> {
  /**
   * The slot props are reactive through getters, read them where they are used
   * (`scroll.loading`) instead of destructuring them.
   */
  children?: JSX.Element | ((props: InfiniteScrollSlotProps) => JSX.Element)

  // Element references for custom trigger detection (when you want different trigger elements)
  startElement?: ElementReference
  endElement?: ElementReference
  itemsElement?: ElementReference

  // Render slots for UI components (when you want custom loading/action components)
  previous?: ActionSlot
  next?: ActionSlot
  loading?: ActionSlot

  // Request options
  params?: ReloadOptions

  onlyNext?: boolean
  onlyPrevious?: boolean

  /** Receives the component API: `<InfiniteScroll ref={(scroll) => (api = scroll)}>` */
  ref?: (scroll: InfiniteScrollRef) => void
}

const componentProps = [
  'data',
  'buffer',
  'as',
  'manual',
  'manualAfter',
  'preserveUrl',
  'reverse',
  'autoScroll',
  'children',
  'startElement',
  'endElement',
  'itemsElement',
  'previous',
  'next',
  'loading',
  'params',
  'onlyNext',
  'onlyPrevious',
  'ref',
] as const

type Elements = {
  start: HTMLElement | null
  end: HTMLElement | null
  items: HTMLElement | null
  scrollableParent: HTMLElement | null
}

export default function InfiniteScroll(props: ComponentProps): JSX.Element {
  const page = usePage()

  const [startElementFromRef, setStartElementFromRef] = createSignal<HTMLElement | null>(null, { ownedWrite: true })
  const [endElementFromRef, setEndElementFromRef] = createSignal<HTMLElement | null>(null, { ownedWrite: true })
  const [itemsElementFromRef, setItemsElementFromRef] = createSignal<HTMLElement | null>(null, { ownedWrite: true })

  const scrollProp = () => page.scrollProps?.[props.data]

  const [loadingPrevious, setLoadingPrevious] = createSignal(false)
  const [loadingNext, setLoadingNext] = createSignal(false)
  const [failedPrevious, setFailedPrevious] = createSignal(false)
  const [failedNext, setFailedNext] = createSignal(false)
  const [requestCount, setRequestCount] = createSignal(0)
  const [hasPreviousPage, setHasPreviousPage] = createSignal(untrack(() => !!scrollProp()?.previousPage))
  const [hasNextPage, setHasNextPage] = createSignal(untrack(() => !!scrollProp()?.nextPage))

  const [elements, setElements] = createSignal<Elements>(
    { start: null, end: null, items: null, scrollableParent: null },
    {
      equals: (a, b) => a.start === b.start && a.end === b.end && a.items === b.items,
    },
  )

  const [infiniteScroll, setInfiniteScroll] = createSignal<UseInfiniteScrollProps | null>(null)

  // Selectors can only be resolved once the markup is in the document, so the
  // elements are looked up by an effect rather than while rendering
  createEffect(
    () =>
      [
        props.startElement,
        startElementFromRef(),
        props.endElement,
        endElementFromRef(),
        props.itemsElement,
        itemsElementFromRef(),
      ] as const,
    ([startElement, startFromRef, endElement, endFromRef, itemsElement, itemsFromRef]) => {
      const items = resolveHTMLElement(itemsElement, itemsFromRef)

      setElements({
        start: resolveHTMLElement(startElement, startFromRef),
        end: resolveHTMLElement(endElement, endFromRef),
        items,
        scrollableParent: getScrollableParent(items),
      })
    },
  )

  const manualMode = createMemo(
    () => (props.manual ?? false) || ((props.manualAfter ?? 0) > 0 && requestCount() >= (props.manualAfter ?? 0)),
  )

  const autoLoad = () => !manualMode()

  const scrollToBottom = (scrollableParent: HTMLElement | null) => {
    if (scrollableParent) {
      scrollableParent.scrollTo({
        top: scrollableParent.scrollHeight,
        behavior: 'instant',
      })
    } else {
      window.scrollTo({
        top: document.body.scrollHeight,
        behavior: 'instant',
      })
    }
  }

  // Main setup effect - only recreated when structural dependencies change
  createEffect(
    () => [props.data, elements()] as const,
    ([data, resolved]) => {
      if (!resolved.items) {
        return
      }

      function syncStateFromDataManager() {
        setRequestCount(instance.dataManager.getRequestCount())
        setHasPreviousPage(instance.dataManager.hasPrevious())
        setHasNextPage(instance.dataManager.hasNext())
      }

      const instance = useInfiniteScroll({
        // Data
        getPropName: () => data,
        inReverseMode: () => props.reverse ?? false,
        shouldFetchNext: () => !props.onlyPrevious,
        shouldFetchPrevious: () => !props.onlyNext,
        shouldPreserveUrl: () => props.preserveUrl ?? false,
        getReloadOptions: () => props.params ?? {},

        // Elements
        getTriggerMargin: () => props.buffer ?? 0,
        getStartElement: () => resolved.start!,
        getEndElement: () => resolved.end!,
        getItemsElement: () => resolved.items!,
        getScrollableParent: () => resolved.scrollableParent,

        // Callbacks
        onBeforePreviousRequest: () => {
          setLoadingPrevious(true)
          setFailedPrevious(false)
        },
        onBeforeNextRequest: () => {
          setLoadingNext(true)
          setFailedNext(false)
        },
        // Flushed right away so the loading indicator is gone before the core
        // restores the scroll position
        onCompletePreviousRequest: ({ completed, failed }) => {
          setLoadingPrevious(false)
          setFailedPrevious(failed)

          if (completed) {
            syncStateFromDataManager()
          }

          flush()
        },
        onCompleteNextRequest: ({ completed, failed }) => {
          setLoadingNext(false)
          setFailedNext(failed)

          if (completed) {
            syncStateFromDataManager()
          }

          flush()
        },
        onDataReset: () => {
          setFailedPrevious(false)
          setFailedNext(false)
          syncStateFromDataManager()
        },
      })

      setInfiniteScroll(() => instance)
      syncStateFromDataManager()

      // Like an element ref, the callback runs once the API is usable
      props.ref?.({
        fetchNext: (options) => instance.dataManager.fetchNext(options),
        fetchPrevious: (options) => instance.dataManager.fetchPrevious(options),
        hasPrevious: () => instance.dataManager.hasPrevious(),
        hasNext: () => instance.dataManager.hasNext(),
      })

      instance.elementManager.setupObservers()
      instance.elementManager.processServerLoadedElements(instance.dataManager.getLastLoadedPage())

      if (untrack(autoLoad)) {
        instance.elementManager.enableTriggers()
      }

      return () => {
        instance.flush()
        setInfiniteScroll(null)
      }
    },
  )

  createEffect(
    () => [autoLoad(), props.onlyNext, props.onlyPrevious, elements(), infiniteScroll()] as const,
    ([auto, , , , instance]) => {
      if (auto) {
        instance?.elementManager.enableTriggers()
      } else {
        instance?.elementManager.disableTriggers()
      }
    },
  )

  createEffect(
    () => elements(),
    (resolved) => {
      if (!resolved.items) {
        return
      }

      // autoScroll defaults to reverse value if not explicitly set
      const shouldAutoScroll = props.autoScroll !== undefined ? props.autoScroll : (props.reverse ?? false)

      if (shouldAutoScroll) {
        scrollToBottom(resolved.scrollableParent)
      }
    },
  )

  const headerAutoMode = () => autoLoad() && !props.onlyNext
  const footerAutoMode = () => autoLoad() && !props.onlyPrevious

  const actionSlotProps = (
    loading: () => boolean,
    failed: () => boolean,
    autoMode: () => boolean,
    hasMore: () => boolean,
    fetch: InfiniteScrollActionSlotProps['fetch'],
  ): InfiniteScrollActionSlotProps => ({
    get loading() {
      return loading()
    },
    get failed() {
      return failed()
    },
    fetch,
    get autoMode() {
      return autoMode()
    },
    get manualMode() {
      return !autoMode()
    },
    get hasMore() {
      return hasMore()
    },
    get loadingPrevious() {
      return loadingPrevious()
    },
    get loadingNext() {
      return loadingNext()
    },
    get failedPrevious() {
      return failedPrevious()
    },
    get failedNext() {
      return failedNext()
    },
    get hasPrevious() {
      return hasPreviousPage()
    },
    get hasNext() {
      return hasNextPage()
    },
  })

  const exposedPrevious = actionSlotProps(loadingPrevious, failedPrevious, headerAutoMode, hasPreviousPage, () =>
    infiniteScroll()?.dataManager.fetchPrevious(),
  )

  const exposedNext = actionSlotProps(loadingNext, failedNext, footerAutoMode, hasNextPage, () =>
    infiniteScroll()?.dataManager.fetchNext(),
  )

  const exposedSlot: InfiniteScrollSlotProps = {
    get loading() {
      return loadingPrevious() || loadingNext()
    },
    get loadingPrevious() {
      return loadingPrevious()
    },
    get loadingNext() {
      return loadingNext()
    },
    get failed() {
      return failedPrevious() || failedNext()
    },
    get failedPrevious() {
      return failedPrevious()
    },
    get failedNext() {
      return failedNext()
    },
  }

  // The trigger shows its own slot, and falls back to the loading slot while it is fetching
  const renderTrigger = (
    slot: () => ActionSlot | undefined,
    slotProps: InfiniteScrollActionSlotProps,
    setElement: (element: HTMLElement) => void,
  ) =>
    createComponent(Dynamic, {
      component: 'div',
      ref: setElement,
      get children() {
        const hasSlot = createMemo(() => !!slot())

        return createMemo(() => {
          if (hasSlot()) {
            return renderSlot(slot(), slotProps)
          }

          return slotProps.loading ? renderSlot(props.loading, slotProps) : null
        })
      },
    } as any)

  // Only render the triggers when no custom element selector/reference is used
  const hasCustomStart = createMemo(() => !!props.startElement)
  const hasCustomEnd = createMemo(() => !!props.endElement)

  const start = createMemo(() =>
    hasCustomStart()
      ? null
      : untrack(() => renderTrigger(() => props.previous, exposedPrevious, setStartElementFromRef)),
  )

  const items = createComponent(
    Dynamic,
    merge(omit(props, ...componentProps), {
      get component() {
        return props.as ?? 'div'
      },
      ref: setItemsElementFromRef,
      get children() {
        return renderSlot(props.children, exposedSlot)
      },
    }) as any,
  )

  const end = createMemo(() =>
    hasCustomEnd() ? null : untrack(() => renderTrigger(() => props.next, exposedNext, setEndElementFromRef)),
  )

  return createMemo(() => (props.reverse ? [end(), items, start()] : [start(), items, end()])) as unknown as JSX.Element
}
