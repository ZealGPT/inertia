import { Form } from '@inertiajs/solid'

// eslint-disable-next-line @typescript-eslint/no-explicit-any
const transformData = (data: Record<string, any>) => {
  const document = data.document || {}
  return document
}

export default () => {
  return (
    <div>
      <h1>Form Precognition Transform Keys</h1>

      <Form action="/precognition/transform-keys" method="post" validationTimeout={100} transform={transformData}>
        {(slot) => (
          <>
            <div>
              <input
                id="email-input"
                name="document[customer][email]"
                placeholder="Email"
                onBlur={() => slot.validate('customer.email')}
              />
              {slot.invalid('customer.email') && <p>{slot.errors['customer.email']}</p>}
              {slot.valid('customer.email') && <p>Email is valid!</p>}
            </div>

            {slot.validating && <p>Validating...</p>}
          </>
        )}
      </Form>
    </div>
  )
}
