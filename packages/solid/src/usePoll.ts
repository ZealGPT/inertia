import { type PollOptions, type ReloadOptions, router } from "@inertiajs/core";
import { getOwner, onCleanup } from "solid-js";
import { createCell, isServer } from "./reactive";

export default function usePoll(
  interval: number,
  requestOptions: ReloadOptions | (() => ReloadOptions) = {},
  options: PollOptions = {
    autoStart: true,
  },
): { start: () => void; stop: () => void; readonly polling: boolean } {
  const autoStart = options.autoStart ?? true;
  const polling = createCell(autoStart);

  const poll = isServer
    ? null
    : router.poll(interval, requestOptions, { ...options, autoStart });

  if (poll && getOwner()) {
    onCleanup(() => poll.destroy());
  }

  return {
    stop: () => {
      poll?.stop();
      polling.set(false);
    },
    start: () => {
      poll?.start();
      polling.set(true);
    },
    get polling() {
      return polling();
    },
  };
}
