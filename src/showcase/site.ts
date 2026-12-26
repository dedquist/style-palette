export const showcasePaths = ["/", "/colors", "/typography", "/components"] as const;
export type ShowcasePath = (typeof showcasePaths)[number];

export function isEditorHost(host: string) {
  return (
    /(^|\.)lovableproject(?:-dev)?\.com$/.test(host) ||
    /^(?:id-)?preview(?:-[a-z0-9]+)?--[^.]+\.lovable\.(?:app|dev)$/.test(host) ||
    /^project--[^.]+-dev\.lovable\.app$/.test(host)
  );
}

// Only an explicit release setting can supply the canonical origin. Never trust a request host.
export function showcaseOrigin(value: string | undefined) {
  if (!value) return null;
  try {
    const url = new URL(value);
    if (
      url.protocol !== "https:" ||
      url.username ||
      url.password ||
      url.search ||
      url.hash ||
      url.pathname !== "/" ||
      url.port ||
      !/^(?:[a-z0-9](?:[a-z0-9-]*[a-z0-9])?\.)+[a-z]{2,}$/.test(url.hostname) ||
      url.hostname.endsWith(".localhost") ||
      isEditorHost(url.hostname)
    )
      return null;
    return url.origin;
  } catch {
    return null;
  }
}

export const publicOrigin = showcaseOrigin(import.meta.env["VITE_PUBLIC_SITE_ORIGIN"]);

export function showcaseSitemap(origin: string | null) {
  const validated = showcaseOrigin(origin ?? undefined);
  if (!validated) return null;
  return [
    '<?xml version="1.0" encoding="UTF-8"?>',
    '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">',
    ...showcasePaths.map((path) => `  <url><loc>${validated}${path}</loc></url>`),
    "</urlset>",
  ].join("\n");
}
