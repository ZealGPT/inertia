import { Link, router } from '@inertiajs/solid'
import { For } from 'solid-js'

interface PreserveUrlProps {
  foo?: string
  items?: {
    data: string[]
    next_page_url?: string
  }
}

const PreserveUrl = (props: PreserveUrlProps) => {
  const loadMore = () => {
    if (props.items?.next_page_url) {
      router.visit(props.items.next_page_url, {
        only: ['items'],
        preserveState: true,
        preserveScroll: true,
        preserveUrl: true,
      })
    }
  }

  return (
    <div>
      <span class="text">This is the links page that demonstrates preserve url on Links</span>
      <span class="foo">Foo is now {props.foo ?? 'default'}</span>

      <Link href="/links/preserve-url-page-two" preserveUrl data={{ foo: 'bar' }} class="preserve">
        [URL] Preserve: true
      </Link>
      <Link href="/links/preserve-url-page-two" preserveUrl={false} data={{ foo: 'baz' }} class="preserve-false">
        [URL] Preserve: false
      </Link>

      {props.items && (
        <div class="items-section">
          <div class="items">
            <For each={props.items.data}>{(item) => <div class="item">{item}</div>}</For>
          </div>

          <span class="items-loaded">Items loaded: {props.items.data.length}</span>
          <span class="has-next-page">{props.items.next_page_url ? 'true' : 'false'}</span>

          {props.items.next_page_url && (
            <Link
              href={props.items.next_page_url}
              only={['items']}
              preserveState
              preserveScroll
              preserveUrl
              class="load-more"
            >
              Load More
            </Link>
          )}

          {props.items.next_page_url && (
            <button onClick={loadMore} class="load-more-router">
              Load More Router
            </button>
          )}
        </div>
      )}
    </div>
  )
}

export default PreserveUrl
