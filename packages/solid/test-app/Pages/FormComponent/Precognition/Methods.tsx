import { Form } from '@inertiajs/solid'

export default () => {
  return (
    <div>
      <h1>Form Precognition - Touch, Reset & Validate</h1>

      <Form action="/precognition/default" method="post" validationTimeout={100}>
        {(slot) => (
          <>
            <div>
              <input name="name" placeholder="Name" onBlur={() => slot.touch('name')} />
              {slot.invalid('name') && <p>{slot.errors.name}</p>}
            </div>

            <div>
              <input name="email" placeholder="Email" onBlur={() => slot.touch('email')} />
              {slot.invalid('email') && <p>{slot.errors.email}</p>}
            </div>

            {slot.validating && <p>Validating...</p>}

            <p id="name-touched">{slot.touched('name') ? 'Name is touched' : 'Name is not touched'}</p>
            <p id="email-touched">{slot.touched('email') ? 'Email is touched' : 'Email is not touched'}</p>
            <p id="any-touched">{slot.touched() ? 'Form has touched fields' : 'Form has no touched fields'}</p>

            <button type="button" onClick={() => slot.validate()}>
              Validate All Touched
            </button>
            <button type="button" onClick={() => slot.validate('name')}>
              Validate Name
            </button>
            <button type="button" onClick={() => slot.validate({ only: ['name', 'email'] })}>
              Validate Name and Email
            </button>
            <button type="button" onClick={() => slot.touch('name', 'email')}>
              Touch Name and Email
            </button>
            <button
              type="button"
              onClick={() => {
                slot.touch('name')
                slot.touch('name')
              }}
            >
              Touch Name Twice
            </button>
            <button type="button" onClick={() => slot.reset()}>
              Reset All
            </button>
            <button type="button" onClick={() => slot.reset('name')}>
              Reset Name
            </button>
            <button type="button" onClick={() => slot.reset('name', 'email')}>
              Reset Name and Email
            </button>
          </>
        )}
      </Form>
    </div>
  )
}
