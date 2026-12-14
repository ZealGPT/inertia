// This component is used for checking the TypeScript implementation; there is no Playwright test depending on it.
import { Form } from '@inertiajs/solid'

interface UserForm {
  name: string
  email: string
}

export default () => {
  return (
    <div>
      <Form<UserForm>
        method="post"
        action="/form-component/types"
        resetOnSuccess={['name', 'email']}
        resetOnError={['name']}
        onSubmitComplete={(slot) => {
          slot.reset('name')
          slot.reset('email')

          // @ts-expect-error - 'invalid_field' should not be a valid key
          slot.reset('invalid_field')
        }}
      >
        {(slot2) => {
          console.log(slot2.errors.name, slot2.errors.email)

          const data = slot2.getData()
          console.log(data.name, data.email)

          slot2.clearErrors('name', 'email')

          // @ts-expect-error - 'invalid_field' should not be a valid key
          slot2.clearErrors('invalid_field')

          return <div>Form content</div>
        }}
      </Form>

      <Form<UserForm> method="post" action="/form-component/types" resetOnSuccess={true} resetOnError={false}>
        {() => <div>Boolean reset</div>}
      </Form>

      <Form<UserForm>
        method="post"
        action="/form-component/types"
        // @ts-expect-error - 'invalid_field' should not be a valid key
        resetOnSuccess={['invalid_field']}
        // @ts-expect-error - 'another_invalid' should not be a valid key
        resetOnError={['another_invalid']}
      >
        {() => <div>Invalid fields</div>}
      </Form>
    </div>
  )
}
