import { type Page } from "@inertiajs/core";
import { createContext } from "solid-js";

const PageContext = createContext<Page | null>(null);

export default PageContext;
