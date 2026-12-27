import { showcaseRobots } from "./robots";
import { expect, it } from "vitest";
import { showcaseOrigin, showcasePaths, showcaseSitemap, isEditorHost } from "./site";
import { pageHead } from "./page-head";

it.each([
  undefined,
  "",
  "http://example.test",
  "https://127.0.0.1",
  "https://ex&ample.test",
  "https://localhost",
  "https://user:pass@example.test",
  "https://example.test/?source=demo",
  "https://example.test/components",
  "https://preview--sample.lovable.app",
  "https://editor.lovableproject.com",
])("avoids accidental or preview canonicals for %s", (value) => {
  const origin = showcaseOrigin(value);
  expect(origin).toBeNull();
  expect(showcaseSitemap(origin)).toBeNull();
  expect(showcaseRobots(value ?? null)).not.toContain("Sitemap:");
  expect(pageHead("/", "Overview", "Example", origin).links).toEqual([]);
  expect(pageHead("/", "Overview", "Example", origin).meta).not.toContainEqual(
    expect.objectContaining({ property: "og:image" }),
  );
});

it("uses the same four release paths for the sitemap, canonical and social URL", () => {
  const origin = showcaseOrigin("https://design.example.test/");
  const sitemap = showcaseSitemap(origin)!;
  expect(isEditorHost("example.lovable.app")).toBe(false);
  const rules = showcaseRobots(origin);
  expect(rules).toContain("User-agent: *\nAllow: /");
  expect(rules.match(/^Sitemap: .+$/gm)).toEqual([
    "Sitemap: https://design.example.test/sitemap.xml",
  ]);
  expect(sitemap.match(/<loc>/g)).toHaveLength(4);
  for (const path of showcasePaths) {
    const href = "https://design.example.test" + path;
    expect(sitemap).toContain(`<loc>${href}</loc>`);
    const page = pageHead(path, "Title", "Description", origin);
    expect(page.links).toEqual([{ rel: "canonical", href }]);
    expect(page.meta).toContainEqual({ property: "og:url", content: href });
    expect(page.meta).toContainEqual({
      property: "og:image",
      content: "https://design.example.test/share-card.png",
    });
  }
});
