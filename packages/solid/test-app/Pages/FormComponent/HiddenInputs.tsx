import { Form } from '@inertiajs/solid'
import { createSignal } from 'solid-js'

export default () => {
  const [token, setToken] = createSignal('abc123')
  const [showOption, setShowOption] = createSignal(false)

  return (
    <Form action="/dump/post" method="post">
      {(slot) => (
        <>
          <h1>Hidden Inputs</h1>

          <div>
            Form is <span>{slot.isDirty ? 'dirty' : 'clean'}</span>
          </div>

          <input type="hidden" name="token" id="token" value={token()} />

          {showOption() && (
            <span>
              <input type="hidden" name="options[]" value="extra" />
            </span>
          )}

          <button type="button" onClick={() => setToken(token() === 'abc123' ? 'def456' : 'abc123')}>
            Toggle token
          </button>
          <button type="button" onClick={() => setShowOption(!showOption())}>
            Toggle option
          </button>
        </>
      )}
    </Form>
  )
}
