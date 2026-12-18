import { Form } from '@inertiajs/solid'
import { createMemo, createSignal } from 'solid-js'

const ChildElement = (props: { name: string }) => {
  const [internalState, setInternalState] = createSignal('')
  const transformedState = createMemo(() => internalState().toUpperCase())

  return (
    <div>
      <label for={props.name}>Child Input</label>
      <input
        id={props.name}
        name={props.name}
        value={transformedState()}
        onInput={(e) => setInternalState(e.currentTarget.value)}
      />
    </div>
  )
}

export default () => {
  return (
    <Form action="/dump/post" method="post">
      {(slot) => (
        <>
          <h1>Form Elements</h1>

          <div>
            Form is <span>{slot.isDirty ? 'dirty' : 'clean'}</span>
          </div>

          <ChildElement name="child" />

          <button type="submit">Submit</button>
        </>
      )}
    </Form>
  )
}
