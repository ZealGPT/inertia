import { InfiniteScroll } from '@inertiajs/solid'
import UserCard, { User } from './UserCard'

export default (props: { users: { data: User[] } }) => {
  return (
    <InfiniteScroll
      data="users"
      style={{ display: 'grid', 'grid-template-columns': 'repeat(4, 1fr)', gap: '20px' }}
      loading={() => (
        <div style={{ 'grid-column': '1 / -1', 'text-align': 'center', padding: '20px' }}>Loading more users...</div>
      )}
    >
      {() => props.users.data.map((user) => <UserCard user={user} />)}
    </InfiniteScroll>
  )
}
