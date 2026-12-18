import { router, usePage } from '@inertiajs/solid'
import { createSignal } from 'solid-js'

export default () => {
  const page = usePage()
  const [flashEvents, setFlashEvents] = createSignal<Record<string, unknown>[]>([])

  router.on('flash', (e) => {
    setFlashEvents((events) => [...events, e.detail.flash])
  })

  return (
    <div>
      <span id="flash">{page.flash ? JSON.stringify(page.flash) : 'no-flash'}</span>
      <span id="flash-events">{JSON.stringify(flashEvents())}</span>
    </div>
  )
}
