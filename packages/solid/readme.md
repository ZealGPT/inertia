# Inertia.js SolidJS Adapter

The SolidJS (v2) adapter for [Inertia.js](https://inertiajs.com/). Requires `solid-js` and `@solidjs/web` 2.0 or newer.

```bash
npm install @inertiajs/solid solid-js @solidjs/web
```

```tsx
// resources/js/app.tsx
import { createInertiaApp } from '@inertiajs/solid'

createInertiaApp({
  resolve: (name) => {
    const pages = import.meta.glob('./Pages/**/*.tsx', { eager: true })
    return pages[`./Pages/${name}.tsx`]
  },
})
```

The API follows the React adapter (`Link`, `Head`, `Form`, `Deferred`, `WhenVisible`, `InfiniteScroll`, `useForm`, `useHttp`, `usePage`, `usePoll`, `usePrefetch`, `useRemember`, `useProp`), so the [Inertia documentation](https://inertiajs.com/) applies. The differences below come from how Solid works.

## Solid specifics

**Pages run once.** A page component is called a single time. Later visits that keep the page mounted (reloads, partial reloads, `preserveState`) update `props` in place, so read props where they are used and don't destructure them.

```tsx
export default (props: { user: { name: string } }) => <h1>{props.user.name}</h1>
```

**`usePage()` returns a store.** Read `page.props.auth.user`, `page.url` or `page.flash` inside JSX, memos or effects.

**Hooks return reactive objects.** `useForm()`, `useHttp()`, `usePrefetch()` and the slot props of `Form` and `InfiniteScroll` expose their state through getters. Use `form.processing` and `form.errors.name` directly instead of destructuring.

```tsx
const form = useForm({ name: '' })

<form onSubmit={(event) => (event.preventDefault(), form.post('/users'))}>
  <input value={form.data.name} onInput={(event) => form.setData('name', event.currentTarget.value)} />
  {form.errors.name && <p>{form.errors.name}</p>}
  <button disabled={form.processing}>Save</button>
</form>
```

`form.data` is a read-only store, written through `form.setData()`. Solid batches writes, so `form.data.name` still holds the previous value on the line after `setData()` in the same handler. Submitting right after `setData()` does send the new value.

**Layouts.** Assign a component declared with `function`, or wrap the layout in an array. An arrow function assigned to `layout` is a layout callback that receives the page props, as in the other adapters.

```tsx
Page.layout = [Layout] // any component
Page.layout = [[Layout, { title: 'Users' }]] // with static props
Page.layout = (props) => ({ title: props.user.name }) // callback
```

Layouts are persistent: navigating between pages that share a layout keeps the layout instance and its state.

**Server-side rendering.** `renderToString` is the default renderer. To wait for async data and `Loading` boundaries, pass a renderer that awaits Solid's stream:

```tsx
import { renderToStream } from '@solidjs/web'

createInertiaApp({
  page,
  render: (app) => renderToStream(app),
  resolve,
  setup:
    ({ App, props }) =>
    () => <App {...props} />,
})
```

The server and the browser have to build the same component tree, so anything that wraps the app (`withApp` or `setup`) has to do the same in both entries.
