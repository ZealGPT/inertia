import { useForm } from '@inertiajs/solid'
import { createEffect, createSignal } from 'solid-js'

export default () => {
  const [count, setCount] = createSignal(0)
  const [effectCount, setEffectCount] = createSignal(0)
  const { data, setData, setDefaults, reset } = useForm({ count: 0, foo: 'bar' })

  createEffect(
    () => [count(), setData, setDefaults],
    () => {
      setData('count', count())
      setDefaults()
      setEffectCount((e) => e + 1)
    },
  )

  return (
    <div>
      <p id="data-count">Count: {count()}</p>
      <button onClick={() => setCount(count() + 1)}>Increment</button>
      <p id="form-data">Form data: {JSON.stringify(data)}</p>
      <button onClick={() => reset()}>Reset</button>
      <p id="effect-count">Effect count: {effectCount()}</p>
    </div>
  )
}
