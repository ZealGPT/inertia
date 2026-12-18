import { InfiniteScroll } from '@inertiajs/solid'
import { For } from 'solid-js'
import { User } from './UserCard'

export default (props: { users: { data: User[] } }) => {
  // Solid compiles static styles into a compact attribute string. Setting the style at
  // runtime keeps the spacing that the test's attribute selector matches.
  const containerStyle = () => ({ height: '120px', 'overflow-x': 'scroll', display: 'flex', width: '100vw' }) as const

  return (
    <div style={containerStyle()}>
      <InfiniteScroll
        data="users"
        style={{ display: 'flex', gap: '20px', height: '120px' }}
        loading={() => (
          <div
            style={{
              'min-width': '150px',
              height: '100px',
              display: 'flex',
              'align-items': 'center',
              'justify-content': 'center',
              border: '1px dashed #ccc',
              'margin-left': '20px',
              'margin-right': '20px',
            }}
          >
            Loading...
          </div>
        )}
      >
        <For each={props.users.data}>
          {(user) => (
            <div
              data-user-id={user.id}
              style={{
                'min-width': '200px',
                height: '100px',
                border: '1px solid #ccc',
                'background-color': '#f5f5f5',
                display: 'flex',
                'align-items': 'center',
                'justify-content': 'center',
                flex: 'none',
              }}
            >
              {user.name}
            </div>
          )}
        </For>
      </InfiniteScroll>
    </div>
  )
}
