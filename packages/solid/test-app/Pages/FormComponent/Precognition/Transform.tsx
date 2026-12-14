import { Form } from '@inertiajs/solid'

export default () => {
  return (
    <div>
      <h1>Form Precognition Transform</h1>

      <Form
        action="/precognition/default"
        method="post"
        validationTimeout={100}
        transform={(data) => ({ name: String(data.name || '').repeat(2) })}
      >
        {(slot) => (
          <>
            <div>
              <input name="name" placeholder="Name" onBlur={() => slot.validate('name')} />
              {slot.invalid('name') && <p>{slot.errors.name}</p>}
              {slot.valid('name') && <p>Name is valid!</p>}
            </div>

            {slot.validating && <p>Validating...</p>}
          </>
        )}
      </Form>
    </div>
  )
}
