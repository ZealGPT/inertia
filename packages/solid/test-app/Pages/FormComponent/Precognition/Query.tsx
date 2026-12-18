import { Form } from '@inertiajs/solid'

export default () => {
  return (
    <div>
      <h1>Form Precognition (QUERY)</h1>

      <Form action="/precognition/default" method="query" validationTimeout={100}>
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

            <button type="submit">Submit</button>
          </>
        )}
      </Form>
    </div>
  )
}
