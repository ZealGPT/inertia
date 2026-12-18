import type { LiveOptions } from '@inertiajs/core'
import { echoLive, type EchoInstance, type EchoOptions as CoreEchoOptions } from '@inertiajs/core/echo'

/** There is no `@laravel/echo-*` package for Solid, so the Echo instance is always resolved by the app. */
export type EchoOptions = CoreEchoOptions & { resolve: () => EchoInstance }

/** Delivers live prop updates over the Echo instance returned by `resolve`. */
export const echo = (options: EchoOptions): LiveOptions =>
  echoLive(
    {
      echo: options.resolve,
      echoIsConfigured: () => true,
    },
    options,
  )
