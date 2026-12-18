// This component is used for checking the TypeScript implementation; there is no Playwright test depending on it.
import { FormComponentRef } from '@inertiajs/core'
import { Form } from '@inertiajs/solid'

interface UserForm {
  name: string
  email: string
}

export default () => {
  let formRef!: FormComponentRef<UserForm>

  return (
    <div>
      <Form<UserForm> action="/users" method="post" ref={(api) => (formRef = api)}>
        <input name="name" />
        <input name="email" />
        <button type="submit">Submit</button>
      </Form>

      <button onClick={() => formRef?.clearErrors('name')}>Clear name error</button>
      <button onClick={() => formRef?.reset('email')}>Reset email</button>

      {/* @ts-expect-error - 'invalid_field' should not be a valid key */}
      <button onClick={() => formRef?.clearErrors('invalid_field')}>Invalid</button>
    </div>
  )
}
