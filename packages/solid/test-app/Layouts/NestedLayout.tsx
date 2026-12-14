import { usePage } from "@inertiajs/solid";
import type { JSX } from "@solidjs/web";
import { createUniqueId } from "solid-js";

export default (props: { children?: JSX.Element }) => {
  const createdAt = Date.now();

  window._inertia_nested_layout_id = createUniqueId();
  window._inertia_nested_layout_props = usePage().props;

  return (
    <div>
      <span>Nested Layout</span>
      <span>{createdAt}</span>
      <div>{props.children}</div>
    </div>
  );
};
