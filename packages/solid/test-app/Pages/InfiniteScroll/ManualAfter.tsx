import { InfiniteScroll } from '@inertiajs/solid'
import { For } from 'solid-js'
import UserCard, { User } from './UserCard'

export default (props: { users: { data: User[] } }) => {
  return (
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
  )
}
