import { InfiniteScroll, useForm } from '@inertiajs/solid'
import { debounce } from 'es-toolkit'
import { For, createEffect, createMemo } from 'solid-js'
import UserCard, { User } from './UserCard'

interface Props {
  users: { data: User[] }
  search?: string
}

export default (props: Props) => {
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
        <For each={props.users.data}>{(user) => <UserCard user={user} />}</For>
      </InfiniteScroll>
    </div>
  )
}
