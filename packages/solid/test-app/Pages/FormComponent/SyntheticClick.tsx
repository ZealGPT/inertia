import { Form } from '@inertiajs/solid'

export default () => {
  let switchInput!: HTMLInputElement

  // Mimics how headless UI libraries update a hidden checkbox and dispatch a plain click event
  const toggleSwitch = () => {
    const setChecked = Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'checked')!.set!

    setChecked.call(switchInput, !switchInput.checked)
    switchInput.dispatchEvent(new Event('click', { bubbles: true }))
  }

  return (
    <Form action="/dump/post" method="post">
      {(slot) => (
        <>
          <h1>Synthetic Click</h1>

          <div>
            Form is <span>{slot.isDirty ? 'dirty' : 'clean'}</span>
          </div>

          <button type="button" onClick={toggleSwitch}>
            Toggle switch
          </button>
          <input ref={switchInput} type="checkbox" name="switch" id="switch" aria-hidden="true" hidden />

          <label>
            <input type="checkbox" name="newsletter" id="newsletter" />
            Newsletter
          </label>
        </>
      )}
    </Form>
  )
}
