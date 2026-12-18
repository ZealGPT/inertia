import { useForm, usePage, usePoll } from '@inertiajs/solid'

export default (props: { time: number }) => {
  const page = usePage<{ errors?: { name?: string } }>()
  const form = useForm({ name: '' })

  const submit = () => {
    form.post('/poll/preserve-errors')
  }

  usePoll(300, {
    only: ['time'],
  })

  return (
    <>
      {page.props.errors?.name && <p id="page-error">{page.props.errors.name}</p>}
      {form.errors.name && <p id="form-error">{form.errors.name}</p>}

      <button type="button" onClick={submit}>
        Submit
      </button>

      <p id="time">Time: {props.time}</p>
    </>
  )
}
