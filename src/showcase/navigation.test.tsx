import { afterEach, expect, it, vi } from "vitest";
import { getRouter } from "../router";

vi.mock("../styles.css?url", () => ({ default: "/assets/showcase.css" }));

afterEach(() => {
  vi.restoreAllMocks();
  vi.unstubAllGlobals();
});

function firstRender(hash = "", changed = false) {
  const router = getRouter();
  const location = router.state.location;
  const render = () =>
    router.emit({
      type: "onRendered",
      ...(changed ? { fromLocation: { ...location, href: "/other" } } : {}),
      toLocation: { ...location, hash },
      hashChanged: !!hash,
      pathChanged: changed,
      hrefChanged: changed || !!hash,
    });
  return { router, render };
}

it("keeps the browser's restored scroll position only during hydration", () => {
  const scroll = vi.spyOn(window, "scrollTo").mockImplementation(() => {});
  const write = vi.spyOn(Storage.prototype, "setItem");
  const { router, render } = firstRender();
  expect(router.options.scrollRestoration).toBe(false);
  vi.stubGlobal("scrollY", 820);
  window.dispatchEvent(new Event("scroll"));
  vi.stubGlobal("scrollY", 0);
  render();
  expect(scroll).toHaveBeenLastCalledWith({ left: 0, top: 820, behavior: "instant" });
  scroll.mockClear();
  render();
  expect(scroll).not.toHaveBeenCalledWith(expect.objectContaining({ top: 820 }));
  window.dispatchEvent(new Event("pagehide"));
  expect(write).not.toHaveBeenCalledWith(
    expect.stringMatching(/^tsr-scroll-restoration/),
    expect.anything(),
  );
});

it("leaves fragment links and route changes to the router", () => {
  vi.stubGlobal("scrollY", 820);
  const scroll = vi.spyOn(window, "scrollTo").mockImplementation(() => {});
  firstRender("privacy").render();
  firstRender("", true).render();
  expect(scroll).not.toHaveBeenCalledWith(expect.objectContaining({ top: 820 }));
});
