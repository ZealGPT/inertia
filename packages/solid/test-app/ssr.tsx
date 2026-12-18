import { createInertiaApp, type ResolvedComponent } from '@inertiajs/solid'
import createServer from '@inertiajs/solid/server'
import { renderToStream } from '@solidjs/web'

createServer((page) =>
  createInertiaApp({
    page,
    // Awaiting the stream resolves with the full markup once async data has settled
    render: (app) => renderToStream(app),
    serverHead: (page) => page.props.head as string[],
    resolve: (name) => {
      const pages = import.meta.glob<ResolvedComponent>('./Pages/SSR/**/*.tsx', { eager: true })
      return pages[`./Pages/${name}.tsx`]
    },
    setup:
      ({ App, props }) =>
      () => <App {...props} />,
    ...(page.url.includes('withTitleCallback') && {
      title: (title, page) => [title, page.props.titleSuffix].filter(Boolean).join(' | '),
    }),
  }),
)
