import { Form } from '@inertiajs/solid'

export default (props: {
  user: {
    name: string
  }
}) => {
  return (
    <Form action="/form-component/default-value" method="patch">
      {(slot) => (
        <>
          <h1>Form Default Values</h1>

          <div>
            <label for="name">Name</label>
            <input type="text" name="name" id="name" value={props.user.name} />
            <div id="error_name">{slot.errors['user.name']}</div>
          </div>

          <button type="submit">Submit</button>
        </>
      )}
    </Form>
  )
}
