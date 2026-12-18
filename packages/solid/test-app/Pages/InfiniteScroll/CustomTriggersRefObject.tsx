import { InfiniteScroll } from '@inertiajs/solid'
import { For } from 'solid-js'
import { User } from './UserCard'

export default (props: { users: { data: User[] } }) => {
  let tableHeader!: HTMLTableSectionElement
  let tableFooter!: HTMLTableSectionElement
  let tableBody!: HTMLTableSectionElement

  return (
    <div style={{ padding: '20px' }}>
      <h1>Custom Triggers with Ref Accessors Test</h1>

      <InfiniteScroll
        data="users"
        startElement={() => tableHeader}
        endElement={() => tableFooter}
        itemsElement={() => tableBody}
      >
        {(slot) => (
          <>
            <div
              style={{
                height: '300px',
                width: '100%',
                'text-align': 'center',
                'line-height': '300px',
                border: '1px solid #ccc',
              }}
            >
              Spacer
            </div>

            <table style={{ width: '100%', 'border-collapse': 'collapse' }}>
              <thead ref={tableHeader} style={{ padding: '10px' }}>
                <tr>
                  <th style={{ padding: '12px', border: '1px solid #ccc' }}>ID</th>
                  <th style={{ padding: '12px', border: '1px solid #ccc' }}>Name</th>
                </tr>
              </thead>

              <tbody ref={tableBody}>
                <For each={props.users.data}>
                  {(user) => (
                    <tr data-user-id={user.id}>
                      <td style={{ padding: '80px 12px', border: '1px solid #ccc' }}>{user.id}</td>
                      <td style={{ padding: '80px 12px', border: '1px solid #ccc' }}>{user.name}</td>
                    </tr>
                  )}
                </For>
                {(slot.loadingPrevious || slot.loadingNext) && (
                  <tr>
                    <td colspan={2} style={{ padding: '12px', border: '1px solid #ccc', 'text-align': 'center' }}>
                      Loading...
                    </td>
                  </tr>
                )}
              </tbody>

              <tfoot ref={tableFooter} style={{ background: '#fdf2e8', padding: '10px' }}>
                <tr>
                  <td colspan={2} style={{ padding: '12px', border: '1px solid #ccc', 'text-align': 'center' }}>
                    Table Footer - Triggers when this comes into view
                  </td>
                </tr>
              </tfoot>
            </table>

            <div
              style={{
                height: '300px',
                width: '100%',
                'text-align': 'center',
                'line-height': '300px',
                border: '1px solid #ccc',
              }}
            >
              Spacer
            </div>
          </>
        )}
      </InfiniteScroll>
    </div>
  )
}
