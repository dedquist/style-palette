import { publicOrigin, type ShowcasePath } from "./site";
/** The showcase is separate from the components that projects import. */
export function pageHead(
  path: ShowcasePath,
  title: string,
  description: string,
  origin = publicOrigin,
) {
  const url = origin ? origin + path : null;
  return {
    links: url ? [{ rel: "canonical", href: url }] : [],
    meta: [
      ...(url ? [{ property: "og:url", content: url }] : []),
      { title },
      { name: "description", content: description },
      { property: "og:title", content: title },
      { property: "og:description", content: description },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
      { name: "twitter:title", content: title },
      { name: "twitter:description", content: description },
    ],
  };
}
