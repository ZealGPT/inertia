import { config, Form } from '@inertiajs/solid'

export default () => {
  // Set global config for withAllErrors (no prop on the Form component)
  config.set('form.withAllErrors', true)

  return (
    <div>
      <h1>Form Precognition - All Errors via Config</h1>

      <Form action="/precognition/with-all-errors" method="post" validationTimeout={100}>
        {(slot) => (
          <>
            <div>
              <input name="name" placeholder="Name" onBlur={() => slot.validate('name')} />
              {slot.invalid('name') && (
                <div>
                  {Array.isArray(slot.errors.name) ? (
                    slot.errors.name.map((error, index) => <p id={`name-error-${index}`}>{error}</p>)
                  ) : (
                    <p id="name-error-0">{slot.errors.name}</p>
                  )}
                </div>
              )}
              {slot.valid('name') && <p>Name is valid!</p>}
            </div>

            <div>
              <input name="email" placeholder="Email" onBlur={() => slot.validate('email')} />
              {slot.invalid('email') && (
                <div>
                  {Array.isArray(slot.errors.email) ? (
                    slot.errors.email.map((error, index) => <p id={`email-error-${index}`}>{error}</p>)
                  ) : (
                    <p id="email-error-0">{slot.errors.email}</p>
                  )}
                </div>
              )}
              {slot.valid('email') && <p>Email is valid!</p>}
            </div>

            {slot.validating && <p>Validating...</p>}
          </>
        )}
      </Form>
    </div>
  )
}
