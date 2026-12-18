import { Form } from '@inertiajs/solid'

export default function PrecognitionHeaders() {
  return (
    <div>
      <h1>Precognition - Custom Headers</h1>

      <Form
        action="/precognition/headers"
        method="post"
        headers={{ 'X-Custom-Header': 'custom-value' }}
        validationTimeout={100}
      >
        {(slot) => (
          <>
            <div>
              <input name="name" placeholder="Name" onBlur={() => slot.validate('name')} />
              {slot.invalid('name') && <p>{slot.errors.name}</p>}
            </div>

            {slot.validating && <p>Validating...</p>}

            <button type="submit">Submit</button>
          </>
        )}
      </Form>
    </div>
  )
}
