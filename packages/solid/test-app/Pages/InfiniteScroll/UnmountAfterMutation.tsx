import { InfiniteScroll, router } from '@inertiajs/solid'
import { For, createSignal, flush } from 'solid-js'
import UserCard, { User } from './UserCard'

export default (props: { users: { data: User[] } }) => {
  const [show, setShow] = createSignal(true)
  const [items, setItems] = createSignal<User[]>(props.users.data)

  const addUser = () => {
    setItems((current) => [...current, { id: 1000, name: 'Added User' }])
    flush()
  }

  const addUserAndUnmount = () => {
    addUser()
    setTimeout(() => setShow(false))
  }

  const addUserAndVisitHome = () => {
    addUser()
    router.visit('/')
  }

  return (
    <div>
      <button onClick={addUserAndUnmount}>Add User and Unmount</button>
      <button onClick={addUserAndVisitHome}>Add User and Visit Home</button>
      <p id="status">Mounted: {String(show())}</p>

      {show() && (
        <InfiniteScroll data="users" style={{ display: 'grid', gap: '20px' }}>
          <For each={items()}>{(user) => <UserCard user={user} />}</For>
        </InfiniteScroll>
      )}
    </div>
  )
}
