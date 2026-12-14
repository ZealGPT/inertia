import { usePage } from "@inertiajs/solid";
import type { JSX } from "@solidjs/web";
import { createUniqueId } from "solid-js";

export default function FnSiteLayout(props: { children?: JSX.Element }) {
  const createdAt = Date.now();

  window._inertia_layout_id = createUniqueId();
  window._inertia_site_layout_props = usePage().props;

  return (
    <div>
      <span>Site Layout</span>
      <span>{createdAt}</span>
      <div>{props.children}</div>
    </div>
  );
}
