import { InfiniteScroll } from '@inertiajs/solid'
import { For } from 'solid-js'
import { User } from './UserCard'

export default (props: { users: { data: User[] } }) => {
  return (
    <InfiniteScroll
      data="users"
      itemsElement="tbody"
      previous={(slot) => (
        <>
          {slot.loading && <p>Loading previous users...</p>}
          {slot.failed && (
            <>
              <p>Failed to load previous users.</p>
              <button onClick={() => slot.fetch()}>Retry previous</button>
            </>
          )}
        </>
      )}
      next={(slot) => (
        <>
          {slot.loading && <p>Loading next users...</p>}
          {slot.failed && (
            <>
              <p>Failed to load next users.</p>
              <button onClick={() => slot.fetch()}>Retry next</button>
            </>
          )}
        </>
      )}
    >
      {(slot) => (
        <>
          <p>Next page failed: {slot.failedNext.toString()}</p>

          <table style={{ width: '100%', 'border-collapse': 'collapse' }}>
            <tbody>
              <For each={props.users.data}>
                {(user) => (
                  <tr data-user-id={user.id}>
                    <td style={{ padding: '10px', border: '1px solid #ccc' }}>{user.id}</td>
                    <td style={{ padding: '10px', border: '1px solid #ccc' }}>{user.name}</td>
                  </tr>
                )}
              </For>
            </tbody>
          </table>
        </>
      )}
    </InfiniteScroll>
  )
}
