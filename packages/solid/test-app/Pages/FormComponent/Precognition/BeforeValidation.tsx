import { Form } from '@inertiajs/solid'
import { isEqual } from 'es-toolkit'

export default function PrecognitionBefore() {
  const handleBeforeValidation = (
    newRequest: { data: Record<string, unknown> | null; touched: string[] },
    oldRequest: { data: Record<string, unknown> | null; touched: string[] },
  ) => {
    const payloadIsCorrect =
      isEqual(newRequest, { data: { name: 'block' }, touched: ['name'] }) &&
      isEqual(oldRequest, { data: {}, touched: [] })

    if (payloadIsCorrect && newRequest.data?.name === 'block') {
      return false
    }

    return true
  }

  return (
    <div>
      <h1>Precognition - onBefore</h1>

      <Form action="/precognition/default" method="post" validationTimeout={100}>
        {(slot) => (
          <>
            <div>
              <label for="name">Name:</label>
              <input
                id="name"
                name="name"
                onInput={() =>
                  slot.validate('name', {
                    onBeforeValidation: handleBeforeValidation,
                  })
                }
              />
              {slot.invalid('name') && <p class="error">{slot.errors.name}</p>}
            </div>

            <div>
              <label for="email">Email:</label>
              <input id="email" name="email" onInput={() => slot.validate('email')} />
              {slot.invalid('email') && <p class="error">{slot.errors.email}</p>}
            </div>

            {slot.validating && <p class="validating">Validating...</p>}

            <button type="submit">Submit</button>
          </>
        )}
      </Form>
    </div>
  )
}
