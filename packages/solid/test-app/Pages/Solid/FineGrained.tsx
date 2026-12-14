import { router, usePage } from '@inertiajs/solid'
import { createEffect, createSignal, For } from 'solid-js'

type Item = { id: number; name: string }

// Solid runs a component once. A reload that keeps the page mounted has to arrive as
// granular updates to the props, not as a new instance of the page.
export default (props: { foo: string; untouched: string; items: Item[] }) => {
  const page = usePage<{ foo: string }>()
  const [count, setCount] = createSignal(0)

  console.log('[setup] foo prop is ' + props.foo)

  createEffect(
    () => props.foo,
    (foo) => console.log('[effect] foo prop is ' + foo),
  )

  createEffect(
    () => props.untouched,
    (untouched) => console.log('[effect] untouched prop is ' + untouched),
  )

  return (
    <div>
      <p id="foo">foo prop is {props.foo}</p>
      <p id="page-foo">page.props.foo is {page.props.foo}</p>
      <p id="url">page.url is {page.url}</p>

      <button id="count" onClick={() => setCount((value) => value + 1)}>
        Count is {count()}
      </button>

      <ul>
        <For each={props.items}>{(item) => <li data-id={item.id}>{item.name}</li>}</For>
      </ul>

      <button onClick={() => router.reload({ data: { foo: 'bar' } })}>Reload</button>
      <button onClick={() => router.reload({ data: { foo: 'baz' }, only: ['foo'] })}>Partial reload</button>
      <button onClick={() => router.reload({ data: { order: 'reversed' } })}>Reverse items</button>
    </div>
  )
}
