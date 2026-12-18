import { Form } from '@inertiajs/solid'

export default () => {
  return (
    <div>
      <h1>Reset On Success (Specific Fields) Test</h1>

      <Form method="post" action="/form-component/reset-on-success-fields" resetOnSuccess={['name']}>
        {(slot) => (
          <>
            <div>
              <label for="name">Name</label>
              <input type="text" name="name" id="name" value="John Doe" />
              {slot.errors.name && <p id="error_name">{slot.errors.name}</p>}
            </div>

            <div>
              <label for="email">Email</label>
              <input type="email" name="email" id="email" value="john@doe.biz" />
              {slot.errors.email && <p id="error_email">{slot.errors.email}</p>}
            </div>

            <button type="submit">Submit</button>
          </>
        )}
      </Form>
    </div>
  )
}
