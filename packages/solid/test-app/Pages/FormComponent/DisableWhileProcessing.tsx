import { Form } from '@inertiajs/solid'

export default (props: { disable: boolean }) => {
  return (
    <div>
      <h1>Form Disable While Processing Test</h1>

      <Form
        method="post"
        action={`/form-component/disable-while-processing/${props.disable ? 'yes' : 'no'}/submit`}
        disableWhileProcessing={props.disable}
      >
        {(slot) => (
          <>
            <div>
              <input type="text" name="name" placeholder="Name" value="John Doe" />
              {slot.errors.name && <p id="error_name">{slot.errors.name}</p>}
            </div>

            <div>
              <button type="submit">Submit</button>
            </div>
          </>
        )}
      </Form>
    </div>
  )
}
