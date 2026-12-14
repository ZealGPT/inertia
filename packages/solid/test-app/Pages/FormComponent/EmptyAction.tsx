import { Form } from '@inertiajs/solid'

export default () => {
  return (
    <div>
      <h1>Form Empty Action Test</h1>

      <Form method="post">
        {(slot) => (
          <>
            <div>
              <input type="text" name="name" placeholder="Name" value="John Doe" />
              {slot.errors.name && <p id="error_name">{slot.errors.name}</p>}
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
