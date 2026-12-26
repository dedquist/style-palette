import { createMemoryHistory, RouterProvider } from "@tanstack/react-router";
import { renderToStaticMarkup } from "react-dom/server";
import { expect, it, vi } from "vitest";
import { getRouter } from "../router";

// Vitest disables CSS processing. Supply the stylesheet URL that Vite normally emits.
vi.mock("../styles.css?url", () => ({ default: "/assets/showcase.css" }));

async function renderPage(path: string) {
  const router = getRouter();
  router.update({
    context: router.options.context,
    history: createMemoryHistory({ initialEntries: [path] }),
  });
  await router.load();
  const html = renderToStaticMarkup(<RouterProvider router={router} />);
  return new DOMParser().parseFromString(html, "text/html");
}

it("gives all four showcase pages distinct headings and matching social metadata", async () => {
  const titles = new Set<string>();
  const descriptions = new Set<string>();
  for (const path of ["/", "/colors", "/typography", "/components"]) {
    const page = await renderPage(path);
    expect(page.querySelectorAll("h1")).toHaveLength(1);
    expect(page.title).toBeTruthy();
    const description = page.querySelector('meta[name="description"]')?.getAttribute("content");
    expect(description).toBeTruthy();
    expect(page.querySelector('meta[property="og:title"]')?.getAttribute("content")).toBe(
      page.title,
    );
    expect(page.querySelector('meta[name="twitter:description"]')?.getAttribute("content")).toBe(
      description,
    );
    titles.add(page.title);
    descriptions.add(description ?? "");
  }
  expect(titles.size).toBe(4);
  expect(descriptions.size).toBe(4);
});

it("uses single navigation links and labels the scrollable table and upload meter", async () => {
  const home = await renderPage("/");
  expect(home.querySelector("a button, button a")).toBeNull();
  expect(home.querySelector('a[href="/components"]')).toBeTruthy();
  const colors = await renderPage("/colors");
  expect(
    colors.querySelector('[role="region"][aria-labelledby="contrast-audit-title"][tabindex="0"]'),
  ).toBeTruthy();
  const components = await renderPage("/components");
  expect(
    components.querySelector('[role="progressbar"][aria-label="Upload progress"]'),
  ).toBeTruthy();
});
