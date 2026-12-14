import { InfiniteScroll, Link, router } from '@inertiajs/solid'
import { For } from 'solid-js'
import UserCard, { User } from './UserCard'

export default (props: { users: { data: User[] } }) => {
  function prependUser(id: number) {
    router.prependToProp('users.data', { id, name: `User ${id}` })
  }

  return (
    <>
      <div style={{ 'margin-bottom': '40px', padding: '20px', 'border-top': '2px solid #ccc' }}>
        <div style={{ 'margin-bottom': '20px' }}>
          <button onClick={() => prependUser(0)} style={{ 'margin-right': '10px' }}>
            Prepend User '0'
          </button>
          <button onClick={() => prependUser(-1)} style={{ 'margin-right': '10px' }}>
            Prepend User '-1'
          </button>
        </div>
        <Link href="/home">Go Home</Link>
      </div>

      <InfiniteScroll
        data="users"
        style={{ display: 'grid', gap: '20px' }}
        manualAfter={2}
        next={(slot) => (
          <>
            {slot.loading && <p>Loading...</p>}

            <p>Manual mode: {slot.manualMode.toString()}</p>

            {slot.manualMode && <button onClick={slot.fetch}>Load next items...</button>}
          </>
        )}
      >
        <For each={props.users.data}>{(user) => <UserCard user={user} />}</For>
      </InfiniteScroll>

      <div style={{ 'margin-top': '40px', padding: '20px', 'border-top': '2px solid #ccc' }}>
        <Link href="/home">Go to Home</Link>
      </div>
    </>
  )
}
