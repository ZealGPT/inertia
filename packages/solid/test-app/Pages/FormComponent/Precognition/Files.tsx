import { Form } from '@inertiajs/solid'
import { createSignal } from 'solid-js'

export default () => {
  const [validateFilesEnabled, setValidateFilesEnabled] = createSignal(false)

  return (
    <div>
      <h1>Form Precognition Files</h1>

      <Form action="/precognition/files" method="post" validationTimeout={100} validateFiles={validateFilesEnabled()}>
        {(slot) => (
          <>
            <div>
              <input name="name" placeholder="Name" onBlur={() => slot.validate('name')} />
              {slot.invalid('name') && <p>{slot.errors.name}</p>}
              {slot.valid('name') && <p>Name is valid!</p>}
            </div>

            <div>
              <input type="file" name="avatar" id="avatar" />
              {slot.invalid('avatar') && <p>{slot.errors.avatar}</p>}
              {slot.valid('avatar') && <p>Avatar is valid!</p>}
            </div>

            {slot.validating && <p>Validating...</p>}

            <button type="button" onClick={() => setValidateFilesEnabled(!validateFilesEnabled())}>
              Toggle Validate Files ({validateFilesEnabled() ? 'enabled' : 'disabled'})
            </button>

            <button type="button" onClick={() => slot.validate({ only: ['name', 'avatar'] })}>
              Validate Both
            </button>
          </>
        )}
      </Form>
    </div>
  )
}
