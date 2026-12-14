import { Link } from '@inertiajs/solid'
export default (props: { foo?: number; bar: number; baz: number; headers: Record<string, string> }) => {
  window._inertia_props = { foo: props.foo ?? 0, bar: props.bar, baz: props.baz, headers: props.headers }

  return (
    <div>
      <span class="text">This is the links page that demonstrates partial reloads</span>
      <span class="foo-text">Foo is now {props.foo ?? 0}</span>
      <span class="bar-text">Bar is now {props.bar}</span>
      <span class="baz-text">Baz is now {props.baz}</span>
      <pre class="headers">{JSON.stringify(props.headers, null, 2)}</pre>

      <Link href="/links/partial-reloads" data={{ foo: props.foo ?? 0 }} class="all">
        Update All
      </Link>
      <Link
        href="/links/partial-reloads"
        only={['headers', 'foo', 'bar']}
        data={{ foo: props.foo ?? 0 }}
        class="foo-bar"
      >
        Only foo + bar
      </Link>
      <Link href="/links/partial-reloads" only={['headers', 'baz']} data={{ foo: props.foo ?? 0 }} class="baz">
        Only baz
      </Link>
      <Link href="/links/partial-reloads" except={['foo', 'bar']} data={{ foo: props.foo ?? 0 }} class="except-foo-bar">
        Except foo + bar
      </Link>
      <Link href="/links/partial-reloads" except={['baz']} data={{ foo: props.foo ?? 0 }} class="except-baz">
        Except baz
      </Link>
    </div>
  )
}
