import { type HeadManager } from "@inertiajs/core";
import { createContext } from "solid-js";

const HeadContext = createContext<HeadManager | null>(null);

export default HeadContext;
