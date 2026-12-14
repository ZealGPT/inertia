import { Deferred, Link, router, usePage } from '@inertiajs/solid'
import { For } from 'solid-js'

const WithPartialReload = (props: { withOnly?: string[]; withExcept?: string[] }) => {
  const handleTriggerPartialReload = () => {
    router.reload({
      only: props.withOnly,
      except: props.withExcept,
    })
  }

  return (
    <div>
      <Deferred data="users" fallback={<span>Loading...</span>}>
        {(slot) => (
          <>
            {slot.reloading && <span id="reloading-indicator">Reloading...</span>}
            <DeferredUsers />
          </>
        )}
      </Deferred>
      <button onClick={handleTriggerPartialReload}>Trigger a partial reload</button>
      <Link href="/deferred-props/page-1" prefetch="hover">
        Prefetch
      </Link>
    </div>
  )
}

const DeferredUsers = () => {
  const props = usePage<{ users?: Array<{ id: number; name: string }> }>().props

  return (
    <div>
      <For each={props.users}>{(user) => <span>{user.name}</span>}</For>
    </div>
  )
}

export default WithPartialReload
