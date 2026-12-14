import { Form } from '@inertiajs/solid'
import { createSignal } from 'solid-js'

export default () => {
  const [successCalled, setSuccessCalled] = createSignal(false)
  const [errorCalled, setErrorCalled] = createSignal(false)
  const [finishCalled, setFinishCalled] = createSignal(false)

  return (
    <div>
      <h1>Form Precognition Callbacks</h1>

      <h2>Callbacks Test</h2>
      <Form action="/precognition/default" method="post" validationTimeout={100}>
        {(slot) => (
          <>
            <div>
              <input name="name" placeholder="Name" onBlur={() => slot.touch('name')} />
            </div>

            {slot.validating && <p>Validating...</p>}
            {successCalled() && <p>onPrecognitionSuccess called!</p>}
            {errorCalled() && <p>onValidationError called!</p>}
            {finishCalled() && <p>onFinish called!</p>}

            <button
              type="button"
              onClick={() => {
                setSuccessCalled(false)
                setErrorCalled(false)
                setFinishCalled(false)
                slot.validate({
                  onPrecognitionSuccess: () => {
                    setSuccessCalled(true)
                  },
                  onValidationError: () => {
                    setErrorCalled(true)
                  },
                  onFinish: () => {
                    setFinishCalled(true)
                  },
                })
              }}
            >
              Validate
            </button>
          </>
        )}
      </Form>
    </div>
  )
}
