import type { JSX } from '@solidjs/web'
import { createEffect, createSignal } from 'solid-js'

export default function PreserveEqualPropsLayout(props: {
  file: { url: string; pages: number }
  children?: JSX.Element
}) {
  const [layoutEffectCount, setLayoutEffectCount] = createSignal(0)

  // Solid tracks the fields that are read, so the effect re-runs when the file changes
  createEffect(
    () => [props.file.url, props.file.pages],
    () => {
      setLayoutEffectCount((count) => count + 1)
    },
  )

  return (
    <div>
      <p id="layout-effect-count">Layout effect count: {layoutEffectCount()}</p>
      {props.children}
    </div>
  )
}
