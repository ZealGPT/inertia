import { InfiniteScroll } from '@inertiajs/solid'
import { For } from 'solid-js'
import { User } from './UserCard'

export default (props: { users: { data: User[] } }) => {
  return (
    <InfiniteScroll data="users" itemsElement="tbody">
      {(slot) => (
        <table style={{ width: '100%', 'border-collapse': 'collapse' }}>
          <thead>
            <tr>
              <th style={{ padding: '8px', border: '1px solid #ccc' }}>ID</th>
              <th style={{ padding: '8px', border: '1px solid #ccc' }}>Name</th>
            </tr>
          </thead>

          <tbody>
            <For each={props.users.data}>
              {(user) => (
                <tr data-user-id={user.id}>
                  <td style={{ padding: '8px', border: '1px solid #ccc' }}>{user.id}</td>
                  <td style={{ padding: '8px', border: '1px solid #ccc' }}>{user.name}</td>
                </tr>
              )}
            </For>
          </tbody>

          <tfoot>
            {(slot.loadingPrevious || slot.loadingNext) && (
              <tr>
                <td colspan={2} style={{ padding: '8px', border: '1px solid #ccc', 'text-align': 'center' }}>
                  Loading...
                </td>
              </tr>
            )}
          </tfoot>
        </table>
      )}
    </InfiniteScroll>
  )
}
