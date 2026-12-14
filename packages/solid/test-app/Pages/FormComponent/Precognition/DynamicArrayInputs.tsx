import { Form } from '@inertiajs/solid'
import { createSignal, For } from 'solid-js'

export default () => {
  const [items, setItems] = createSignal<Array<{ name: string }>>([])

  function addItem() {
    setItems([...items(), { name: '' }])
  }

  function updateItem(index: number, value: string) {
    const newItems = [...items()]
    newItems[index] = { name: value }
    setItems(newItems)
  }

  return (
    <div>
      <button id="add-item" onClick={addItem}>
        Add Item
      </button>

      <Form action="/precognition/dynamic-array-inputs" method="post" validationTimeout={100}>
        {(slot) => (
          <>
            {/* Index-keyed rows, so an input keeps its DOM node (and focus) while its value changes */}
            <For each={items()} keyed={false}>
              {(item, idx) => (
                <div>
                  <input
                    value={item().name}
                    name={`items.${idx}.name`}
                    onInput={(e) => updateItem(idx, e.currentTarget.value)}
                    onBlur={() => slot.validate(`items.${idx}.name`)}
                  />
                  {slot.invalid(`items.${idx}.name`) && (
                    <p id={`items.${idx}.name-error`}>{slot.errors[`items.${idx}.name`]}</p>
                  )}
                </div>
              )}
            </For>

            {slot.validating && <p>Validating...</p>}
          </>
        )}
      </Form>
    </div>
  )
}
