import { Form } from '@inertiajs/solid'
import ChildComponent from './ChildComponent'

export default () => (
  <>
    <Form action="/dump/post" method="post">
      {(slot) => (
        <>
          <div>
            <span>Form 1 Parent: {slot.isDirty ? 'dirty' : 'clean'}</span>
            {slot.errors.name && <span> | Error: {slot.errors.name}</span>}
          </div>
          <input type="text" name="name" value="Form 1 Name" />
          <ChildComponent formId="form1" />
        </>
      )}
    </Form>

    <Form action="/dump/post" method="post">
      {(slot2) => (
        <>
          <div>
            <span>Form 2 Parent: {slot2.isDirty ? 'dirty' : 'clean'}</span>
            {slot2.errors.name && <span> | Error: {slot2.errors.name}</span>}
          </div>
          <input type="text" name="name" value="Form 2 Name" />
          <ChildComponent formId="form2" />
        </>
      )}
    </Form>
  </>
)
