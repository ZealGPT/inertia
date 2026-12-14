import { Deferred, useForm, usePage } from '@inertiajs/solid'

const Foo = () => {
  const page = usePage<{ foo?: { text: string } }>()

  return <div id="foo">{page.props.foo?.text}</div>
}

export default () => {
  const page = usePage<{ errors: { name?: string } }>()
  const form = useForm({
    name: '',
  })

  const submit = () => {
    form.post('/deferred-props/with-errors')
  }

  return (
    <>
      <Deferred data="foo" fallback={<div>Loading foo...</div>}>
        <Foo />
      </Deferred>

      {page.props.errors?.name && <p id="page-error">{page.props.errors.name}</p>}
      {form.errors.name && <p id="form-error">{form.errors.name}</p>}

      <button type="button" onClick={submit}>
        Submit
      </button>
    </>
  )
}
