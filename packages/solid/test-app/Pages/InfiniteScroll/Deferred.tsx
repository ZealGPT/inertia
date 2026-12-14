import { Deferred, InfiniteScroll, usePage } from '@inertiajs/solid'
import { For } from 'solid-js'
import UserCard, { User } from './UserCard'

const Users = () => {
  const page = usePage<{ users: { data: User[] } }>()

  return (
    <InfiniteScroll
      data="users"
      style={{ display: 'grid', gap: '20px' }}
      manual
      previous={(slot) => (
        <>
          <p>Has more previous items: {slot.hasMore.toString()}</p>
          <button onClick={slot.fetch}>{slot.loading ? 'Loading previous items...' : 'Load previous items'}</button>
        </>
      )}
      next={(slot2) => (
        <>
          <p>Has more next items: {slot2.hasMore.toString()}</p>
          <button onClick={slot2.fetch}>{slot2.loading ? 'Loading next items...' : 'Load next items'}</button>
        </>
      )}
    >
      <For each={page.props.users.data}>{(user) => <UserCard user={user} />}</For>
    </InfiniteScroll>
  )
}

export default () => {
  return (
    <Deferred data="users" fallback={<div>Loading deferred scroll prop...</div>}>
      <Users />
    </Deferred>
  )
}
