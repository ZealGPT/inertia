import type { JSX } from "@solidjs/web";
import { createUniqueId } from "solid-js";

export default function ContentLayout(props: {
  padding?: string;
  maxWidth?: string;
  children?: JSX.Element;
}) {
  window._inertia_content_layout_id = createUniqueId();

  return (
    <div
      class="content-layout"
      data-padding={props.padding ?? "md"}
      data-max-width={props.maxWidth ?? "lg"}
    >
      <div class="content-wrapper">{props.children}</div>
    </div>
  );
}
