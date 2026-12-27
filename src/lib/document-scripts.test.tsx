import { expect, it } from "vitest";
import { restrictDocumentScripts } from "./document-scripts";

it("allows only same-origin built script files without changing earlier policies", () => {
  const prior = "default-src 'self'; frame-ancestors 'none'";
  const headers = new Headers({
    "Content-Type": "text/html; charset=utf-8",
    "Content-Security-Policy": prior,
  });
  restrictDocumentScripts(headers, new URL("https://example.test:444/page?filter=test"));
  expect(headers.get("Content-Security-Policy")).toBe(
    prior + ", script-src-elem 'unsafe-inline' https://example.test:444/assets/",
  );
});

it("keeps the document rule away from JSON and XML", () => {
  for (const type of ["application/json", "application/xml"]) {
    const headers = new Headers({ "content-type": type });
    restrictDocumentScripts(headers, new URL("https://example.test/"));
    expect(headers.has("Content-Security-Policy")).toBe(false);
  }
});
