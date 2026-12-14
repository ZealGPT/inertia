import { Form } from '@inertiajs/solid'

export default () => {
  return (
    <div>
      <h1>Form Precognition - Array Errors</h1>

      <Form action="/precognition/with-all-errors" method="post" validationTimeout={100}>
        {(slot) => (
          <>
            <div>
              <input name="name" placeholder="Name" onBlur={() => slot.validate('name')} />
              {slot.invalid('name') && <p>{slot.errors.name}</p>}
              {slot.valid('name') && <p>Name is valid!</p>}
            </div>

            <div>
              <input name="email" placeholder="Email" onBlur={() => slot.validate('email')} />
              {slot.invalid('email') && <p>{slot.errors.email}</p>}
              {slot.valid('email') && <p>Email is valid!</p>}
            </div>

            {slot.validating && <p>Validating...</p>}
          </>
        )}
      </Form>
    </div>
  )
}
