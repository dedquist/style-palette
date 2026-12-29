import { publicOrigin, type ShowcasePath } from "./site";
/** The showcase is separate from the components that projects import. */
export function pageHead(
  path: ShowcasePath,
  title: string,
  description: string,
  origin = publicOrigin,
) {
  const url = origin ? origin + path : null;
  const image = origin ? origin + "/share-card.png" : null;
  const imageAlt = "Refined Modern Tech design system, with four palette samples.";
  return {
    links: url ? [{ rel: "canonical", href: url }] : [],
    meta: [
      ...(url ? [{ property: "og:url", content: url }] : []),
      { title },
      { name: "description", content: description },
      { property: "og:title", content: title },
      { property: "og:description", content: description },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: image ? "summary_large_image" : "summary" },
      ...(image
        ? [
            { property: "og:image", content: image },
            { property: "og:image:alt", content: imageAlt },
            { property: "og:image:width", content: "1200" },
            { property: "og:image:height", content: "630" },
            { name: "twitter:image", content: image },
            { name: "twitter:image:alt", content: imageAlt },
          ]
        : []),
      { name: "twitter:title", content: title },
      { name: "twitter:description", content: description },
    ],
  };
}
