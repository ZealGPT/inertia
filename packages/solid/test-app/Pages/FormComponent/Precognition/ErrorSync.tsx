import { Form } from '@inertiajs/solid'

export default () => {
  return (
    <div>
      <h1>Precognition Error Sync Test</h1>

      <Form action="/precognition/error-sync" method="post" validationTimeout={100}>
        {(slot) => (
          <>
            <div>
              <input name="name" placeholder="Name" onBlur={() => slot.validate('name')} />
              {slot.invalid('name') && <p id="name-error">{slot.errors.name}</p>}
            </div>

            <div>
              <input name="email" placeholder="Email" onBlur={() => slot.validate('email')} />
              {slot.invalid('email') && <p id="email-error">{slot.errors.email}</p>}
            </div>

            {slot.validating && <p id="validating">Validating...</p>}

            <button type="submit" id="submit-btn">
              Submit
            </button>
          </>
        )}
      </Form>
    </div>
  )
}
