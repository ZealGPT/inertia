import { Form } from '@inertiajs/solid'

export default () => {
  return (
    <div>
      <h1>OnSubmitComplete Defaults Test</h1>

      <Form method="post" onSubmitComplete={(props) => props.defaults()}>
        {(slot) => (
          <>
            <div>
              <p id="dirty-status">{slot.isDirty ? 'Form is dirty' : 'Form is clean'}</p>
            </div>

            <div>
              <input type="text" name="name" id="name" placeholder="Name" value="John Doe" />
              {slot.errors.name && <p id="error_name">{slot.errors.name}</p>}
            </div>

            <div>
              <input type="email" name="email" id="email" placeholder="Email" value="john@doe.biz" />
              {slot.errors.email && <p id="error_email">{slot.errors.email}</p>}
            </div>

            <div>
              <button type="submit">Submit</button>
            </div>
          </>
        )}
      </Form>
    </div>
  )
}
