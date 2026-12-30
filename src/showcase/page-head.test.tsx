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
  const brand = home.querySelector('header a[href="/"]')!;
  expect(brand.querySelector('[aria-hidden="true"]')?.textContent?.trim()).toBe("R");
  expect(brand.textContent).toContain("Refined / System");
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

it("serves local lightbox examples and explains form behavior where visitors type", async () => {
  const page = await renderPage("/components");
  const images = [...page.querySelectorAll('img[src^="/showcase/"]')];
  expect(images).toHaveLength(6);
  expect(page.querySelector("[data-nav-avatar]")?.getAttribute("src")).toBe("/showcase/orbit.svg");
  for (const image of images) {
    expect(Number(image.getAttribute("width"))).toBeGreaterThan(0);
    expect(Number(image.getAttribute("height"))).toBeGreaterThan(0);
  }
  expect(images.every((i) => i.getAttribute("loading") === "lazy")).toBe(true);
  expect(page.querySelector("img[src^='http']")).toBeNull();
  expect(page.querySelector("form")?.getAttribute("aria-describedby")).toBe("project-note");
  expect(page.querySelector("#project-note")?.textContent).toContain("No project will be saved");
});
it("makes notice and license available across demo pages", async () => {
  for (const route of ["/", "/colors", "/typography", "/components"]) {
    const page = await renderPage(route);
    expect(page.querySelector("footer #privacy summary")?.textContent).toContain("Privacy");
    expect(page.querySelector("footer #terms a")?.getAttribute("href")).toMatch(
      /\/style-palette\/blob\/main\/LICENSE$/,
    );
    expect(page.querySelector('[aria-label="Main navigation"] [aria-current="page"]')).toBeTruthy();
  }
});

it("keeps a single preview shell when switching between examples", async () => {
  for (const route of ["/", "/colors", "/typography", "/components"]) {
    const page = await renderPage(route);
    expect(page.querySelectorAll("header")).toHaveLength(1);
    expect(page.querySelectorAll("main")).toHaveLength(1);
    expect(page.querySelector('a[href="#showcase-main"]')).toBeTruthy();
    expect(page.querySelector('main#showcase-main[tabindex="-1"]')).toBeTruthy();
    expect(page.querySelectorAll('select[aria-label="Color palette"]')).toHaveLength(1);
  }
});

it("keeps the compact sample navigation keyboard-scrollable", async () => {
  const page = await renderPage("/components");
  expect(page.querySelector('[aria-label="Views demo"][tabindex="0"]')).toBeTruthy();
});

it("keeps one scroll offset for keyboard focus and all 31 server-rendered component targets", async () => {
  const page = await renderPage("/components");
  const links = page.querySelectorAll('nav[aria-label="Components"] a[href^="#"]');
  expect(links).toHaveLength(31);
  expect(new Set([...links].map((link) => link.getAttribute("href"))).size).toBe(links.length);
  for (const link of links) {
    const targets = page.querySelectorAll(link.getAttribute("href")!);
    expect(targets).toHaveLength(1);
    expect(targets[0]?.querySelector("h2")?.textContent).toBe(link.textContent);
    expect(targets[0]?.className).not.toMatch(/\bscroll-mt-/);
  }
  const selects = page.querySelectorAll("header select");
  expect(selects).toHaveLength(3);
  for (const choice of selects) expect(choice.classList.contains("border-input")).toBe(true);
});

it("preserves the tested solid button surfaces on hover for actions and links", async () => {
  const page = await renderPage("/components");
  const primary = page.querySelector("#button .bg-primary")!;
  const link = page.querySelector("#button-link a.bg-primary")!;
  const destructive = page.querySelector("#button .bg-destructive")!;
  const submit = page.querySelector('form button[type="submit"]')!;
  for (const control of [primary, link, destructive, submit]) {
    expect(control.className).not.toMatch(/hover:bg-(primary|destructive)\//);
    expect(control.className).toContain("hover:shadow-");
  }
});

it("keeps all four page destinations in a single initial navigation without scripts", async () => {
  const page = await renderPage("/colors");
  const nav = page.querySelector('header [aria-label="Main navigation"]')!;
  expect([...nav.querySelectorAll("a")].map((link) => link.getAttribute("href"))).toEqual([
    "/",
    "/colors",
    "/typography",
    "/components",
  ]);
  expect(nav.classList.contains("[@media(scripting:none)]:flex")).toBe(true);
  for (const control of page.querySelectorAll("header button, header select")) {
    expect(control.closest('[class~="[@media(scripting:none)]:hidden"]')).toBeTruthy();
  }
});

it.each(["/gone-example?from=sample", "/components/missing", "/colors/missing/deeper?from=sample"])(
  "identifies a missing destination without echoing the shared URL (%s)",
  async (path) => {
    const page = await renderPage(path);
    expect(page.title).toBe("Page not found — Refined Modern Tech");
    expect(page.querySelector('meta[name="robots"]')?.getAttribute("content")).toBe("noindex");
    expect(page.querySelector('link[rel="canonical"]')).toBeNull();
    expect(page.querySelectorAll("main")).toHaveLength(1);
    expect(page.querySelector('main a[href="/"]')).toBeTruthy();
  },
);
