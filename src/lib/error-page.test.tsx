import { afterEach, expect, it, vi } from "vitest";
import server from "../server";

vi.mock("./error-capture", () => ({ consumeLastCapturedError: () => undefined }));
vi.mock("@tanstack/react-start/server-entry", () => ({
  default: {
    fetch: () => {
      throw new Error("placeholder-failure");
    },
  },
}));

afterEach(() => {
  vi.unstubAllEnvs();
  vi.restoreAllMocks();
});

it.each([
  ["https://public.example.test", false],
  ["https://preview--sample.lovable.dev", true],
] as const)("keeps the emergency response usable and private at %s", async (host, preview) => {
  vi.stubEnv("PROD", true);
  vi.spyOn(console, "error").mockImplementation(() => {});
  const res = await server.fetch(new Request(host + "/?ref=test-value"), {}, {});
  expect(res.status).toBe(500);
  expect(res.headers.get("content-type")).toContain("text/html");
  expect(res.headers.get("content-security-policy")).toContain("script-src-elem");
  expect(res.headers.get("cache-control")).toContain("no-store");
  expect(res.headers.get("referrer-policy")).toBe("no-referrer");
  expect(res.headers.has("x-robots-tag")).toBe(preview);
  const html = await res.text();
  expect(html).toContain("<main");
  expect(html).toContain("location.reload()");
  expect(html).toContain('href="/"');
  expect(html).not.toMatch(/placeholder-failure|test-value/);
});
