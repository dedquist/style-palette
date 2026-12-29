import { afterEach, describe, expect, it, vi } from "vitest";
import { reportLovableError } from "./lovable-error-reporting";

function hooks(hostname: string, development: boolean) {
  const events = vi.fn();
  const notify = vi.fn();
  vi.stubEnv("DEV", development);
  vi.stubGlobal("window", {
    location: { hostname, pathname: "/private/test-placeholder", search: "?code=test" },
    __lovableEvents: { captureException: events },
    __lovableReportRuntimeError: notify,
  });
  return { events, notify };
}

afterEach(() => {
  vi.unstubAllEnvs();
  vi.unstubAllGlobals();
});

describe("root error reporting", () => {
  it.each([
    ["app.example.test", false],
    ["preview--example.lovable.app", false],
    ["app.example.test", true],
    ["preview--example.lovable.dev.example.test", true],
    ["example.lovable.app", true],
  ] as const)("never reports on %s with DEV=%s", (host, dev) => {
    const { events, notify } = hooks(host, dev);
    reportLovableError();
    expect(events).not.toHaveBeenCalled();
    expect(notify).not.toHaveBeenCalled();
  });

  it.each(["editor.lovableproject.com", "preview--example.lovable.app"])(
    "sends only a static development signal on %s",
    (host) => {
      const { events, notify } = hooks(host, true);
      reportLovableError();
      expect(events).not.toHaveBeenCalled();
      expect(notify.mock.calls).toEqual([[{ message: "React root boundary rendered." }]]);
    },
  );

  it("keeps recovery available if the editor throws", () => {
    const { notify } = hooks("editor.lovableproject.com", true);
    notify.mockImplementation(() => {
      throw new Error("unavailable");
    });
    expect(() => reportLovableError()).not.toThrow();
  });
});
