import { InfiniteScroll, useForm, usePage } from '@inertiajs/solid'
import { For } from 'solid-js'
import UserCard, { User } from './UserCard'

export default (props: { users: { data: User[] } }) => {
  const page = usePage<{ errors?: { name?: string } }>()
  const form = useForm({ name: '' })

  const submit = () => {
    form.post('/infinite-scroll/preserve-errors')
  }

  return (
    <>
      {page.props.errors?.name && <p id="page-error">{page.props.errors.name}</p>}
      {form.errors.name && <p id="form-error">{form.errors.name}</p>}

      <button type="button" onClick={submit}>
        Submit
      </button>

      <InfiniteScroll
        data="users"
        style={{ display: 'grid', gap: '20px' }}
        manual
        previous={(slot) =>
          slot.hasMore ? (
            <button id="load-previous" onClick={slot.fetch}>
              {slot.loading ? 'Loading previous items...' : 'Load previous items'}
            </button>
          ) : null
        }
        next={(slot2) =>
          slot2.hasMore ? (
            <button id="load-next" onClick={slot2.fetch}>
              {slot2.loading ? 'Loading next items...' : 'Load next items'}
            </button>
          ) : null
        }
      >
        <For each={props.users.data}>{(user) => <UserCard user={user} />}</For>
      </InfiniteScroll>
    </>
  )
}
