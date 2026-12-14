import { type JSX, NoHydration, resolveSSRNode } from "@solidjs/web";
import { escape } from "es-toolkit/compat";
import {
  children as resolveChildren,
  createComponent,
  createEffect,
  onCleanup,
  onSettled,
  useContext,
} from "solid-js";
import HeadContext from "./HeadContext";
import { isServer } from "./reactive";

type InertiaHeadProps = {
  title?: string;
  children?: JSX.Element;
};

const voidTags = [
  "area",
  "base",
  "br",
  "col",
  "embed",
  "hr",
  "img",
  "input",
  "keygen",
  "link",
  "meta",
  "param",
  "source",
  "track",
  "wbr",
];

const openingTag = /^<([a-zA-Z][^\s/>]*)((?:[^>"']|"[^"]*"|'[^']*')*)>/;

// Moves the `head-key` attribute to `data-inertia`, which is what the head manager
// uses to match elements.
function withInertiaAttribute(element: string): string {
  return element.replace(
    openingTag,
    (_match, tag: string, attributes: string) => {
      let key = "";

      const rest = attributes
        .replace(
          /\shead-key(?:=(?:"([^"]*)"|'([^']*)'|([^\s"'>]+)))?/,
          (_attribute, double, single, bare) => {
            key = double ?? single ?? bare ?? "";

            return "";
          },
        )
        // Hydration markers have no meaning outside of the app root
        .replace(/\s_hk(?:=(?:"[^"]*"|'[^']*'|[^\s"'>]+))?/, "")
        .replace(/\sdata-inertia(?:=(?:"[^"]*"|'[^']*'|[^\s"'>]+))?/, "");

      const attribute = ` data-inertia="${escape(key)}"`;

      // The head manager recognizes titles by `<title `, so there the attribute leads
      return tag.toLowerCase() === "title"
        ? `<${tag}${attribute}${rest}>`
        : `<${tag}${rest}${attribute}>`;
    },
  );
}

// Splits a string of server-rendered markup into its top-level elements
function splitElements(html: string): string[] {
  const elements: string[] = [];
  let rest = html.replace(/<!--[\s\S]*?-->/g, "");

  while (rest.length > 0) {
    const start = rest.indexOf("<");

    if (start === -1) {
      break;
    }

    rest = rest.slice(start);

    const match = rest.match(openingTag);

    if (!match) {
      rest = rest.slice(1);
      continue;
    }

    const tag = match[1].toLowerCase();

    if (voidTags.includes(tag) || match[0].endsWith("/>")) {
      elements.push(match[0]);
      rest = rest.slice(match[0].length);
      continue;
    }

    // Find the matching closing tag, taking nested elements of the same name into account
    const pattern = new RegExp(`<${tag}(?=[\\s/>])|</${tag}\\s*>`, "gi");
    pattern.lastIndex = match[0].length;
    let depth = 1;
    let end = rest.length;
    let token: RegExpExecArray | null;

    while ((token = pattern.exec(rest))) {
      depth += token[0][1] === "/" ? -1 : 1;

      if (depth === 0) {
        end = token.index + token[0].length;
        break;
      }
    }

    elements.push(rest.slice(0, end));
    rest = rest.slice(end);
  }

  return elements;
}

export default function Head(props: InertiaHeadProps): JSX.Element {
  const headManager = useContext(HeadContext)!;
  const provider = headManager.createProvider();

  const withTitle = (elements: string[]): string[] => {
    const title = props.title;

    if (title && !elements.find((tag) => tag.startsWith("<title"))) {
      elements.push(`<title data-inertia="">${escape(title)}</title>`);
    }

    return elements;
  };

  // The children are never returned from this component. On the server they are rendered
  // to a string, in the browser they become detached elements that get serialized. Either
  // way they must stay out of hydration, which is what the NoHydration scope is for.
  const rendered = createComponent(NoHydration, {
    get children() {
      return isServer ? props.children : undefined;
    },
  });

  if (isServer) {
    const html = (resolveSSRNode(rendered) as { t: string[] }).t.join("");

    provider.update(withTitle(splitElements(html).map(withInertiaAttribute)));
  }

  // The elements are created once the app has settled (so after hydration), and are
  // serialized again whenever Solid updates them in place
  onSettled(() => {
    const nodes = resolveChildren(() => props.children);

    const elements = () =>
      nodes
        .toArray()
        .filter((node): node is Element => node instanceof Element);

    const update = () => {
      provider.update(
        withTitle(
          elements().map((element) => withInertiaAttribute(element.outerHTML)),
        ),
      );
    };

    const observer = new MutationObserver(update);

    createEffect(
      () => [elements(), props.title] as const,
      ([current]) => {
        observer.disconnect();

        current.forEach((element) =>
          observer.observe(element, {
            attributes: true,
            characterData: true,
            childList: true,
            subtree: true,
          }),
        );

        update();
      },
    );

    return () => observer.disconnect();
  });

  onCleanup(() => {
    // The server disposes the app as soon as it is rendered, the collected
    // elements have to outlive that
    if (!isServer) {
      provider.disconnect();
    }
  });

  return null;
}
