import { Form } from '@inertiajs/solid'
import { createEffect, createSignal } from 'solid-js'

export default () => {
  const [country, setCountry] = createSignal('')
  let input!: HTMLInputElement

  // Mimics how UI library selects submit their value: the value attribute changes, no event fires
  createEffect(country, (value) => input.setAttribute('value', value))

  return (
    <Form action="/dump/post" method="post">
      {(slot) => (
        <>
          <h1>Controlled Input</h1>

          <div>
            Form is <span>{slot.isDirty ? 'dirty' : 'clean'}</span>
          </div>

          <input
            name="country"
            id="country"
            ref={input}
            aria-hidden="true"
            tabindex={-1}
            style={{ position: 'absolute', opacity: 0, 'pointer-events': 'none' }}
          />

          <button type="button" onClick={() => setCountry('nl')}>
            Select Netherlands
          </button>
          <button type="button" onClick={() => setCountry('')}>
            Clear country
          </button>
        </>
      )}
    </Form>
  )
}
