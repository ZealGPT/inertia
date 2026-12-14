import { Form } from '@inertiajs/solid'
import ChildComponent from './ChildComponent'
import NestedComponent from './NestedComponent'
import OutsideFormComponent from './OutsideFormComponent'

export default () => (
  <>
    <Form action="/dump/post" method="post">
      {(slot) => (
        <>
          <div>
            <span>Parent: Form is {slot.isDirty ? 'dirty' : 'clean'}</span>
            {slot.hasErrors && <span> | Parent: Form has errors</span>}
            {slot.errors.name && <span> | {slot.errors.name}</span>}
          </div>

          <input type="text" name="name" value="John Doe" />
          <input type="email" name="email" value="john@example.com" />

          <ChildComponent />
          <NestedComponent />
        </>
      )}
    </Form>

    <OutsideFormComponent />
  </>
)
