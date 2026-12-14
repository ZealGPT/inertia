import {
  type Page,
  type PageProps,
  type SharedPageProps,
} from "@inertiajs/core";
import { useContext } from "solid-js";
import PageContext from "./PageContext";

/**
 * Returns the current page as a reactive store. Read from it where the value is
 * used (JSX, memos, effects), e.g. `usePage().props.auth.user.name`.
 */
export default function usePage<
  TPageProps extends PageProps = PageProps,
>(): Page<TPageProps & SharedPageProps> {
  const page = useContext(PageContext);

  if (!page) {
    throw new Error("usePage must be used within the Inertia component");
  }

  return page as Page<TPageProps & SharedPageProps>;
}
