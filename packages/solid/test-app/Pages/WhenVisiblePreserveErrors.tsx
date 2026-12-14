import { useForm, usePage, WhenVisible } from '@inertiajs/solid'

export default (props: { foo?: string }) => {
  const page = usePage<{ errors?: { name?: string } }>()
  const form = useForm({ name: '' })

  const submit = () => {
    form.post('/when-visible/preserve-errors')
  }

  return (
    <>
      {page.props.errors?.name && <p id="page-error">{page.props.errors.name}</p>}
      {form.errors.name && <p id="form-error">{form.errors.name}</p>}

      <button type="button" onClick={submit}>
        Submit
      </button>

      <div style={{ height: '2000px' }}></div>

      <WhenVisible data="foo" fallback={<div id="loading">Loading props.foo...</div>}>
        <div id="foo">Foo: {props.foo}</div>
      </WhenVisible>
    </>
  )
}
