import { InfiniteScroll, useForm } from '@inertiajs/solid'
import { debounce } from 'es-toolkit'
import { For, createEffect, createMemo } from 'solid-js'
import UserCard, { User } from './UserCard'

export default (props: { users: { data: User[] }; search?: string }) => {
  const { data, setData, get } = useForm({
    search: props.search,
  })

  const debouncedSearch = createMemo(() =>
    debounce(() => {
      get('', {
        preserveState: true,
        replace: true,
        only: ['users', 'search'],
        reset: ['users'],
      })
    }, 250),
  )

  createEffect(
    () => [data.search, props.search, debouncedSearch()],
    () => {
      if (data.search !== props.search) {
        debouncedSearch()()
      }
    },
  )

  const handleSearchChange = (e: Event & { currentTarget: HTMLInputElement }) => {
    setData('search', e.currentTarget.value)
  }

  return (
    <div>
      <div style={{ 'margin-bottom': '20px', display: 'flex', gap: '10px' }}>
        <div>Current search: {props.search || 'none'}</div>
        <input value={data.search || ''} onInput={handleSearchChange} placeholder="Search..." />
      </div>

      <InfiniteScroll
        data="users"
        buffer={2000}
        style={{ display: 'grid', gap: '20px' }}
        loading={() => <div style={{ 'text-align': 'center', padding: '20px' }}>Loading...</div>}
      >
        <For each={props.users.data}>{(user) => <UserCard user={user} />}</For>
      </InfiniteScroll>
    </div>
  )
}
