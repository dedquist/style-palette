import { isEditorHost, publicOrigin, showcaseSitemap } from "./showcase/site";
import { showcaseRobots } from "./showcase/robots";
import { restrictDocumentScripts } from "./lib/document-scripts";
import "./lib/error-capture";

import { consumeLastCapturedError } from "./lib/error-capture";
import { renderErrorPage } from "./lib/error-page";

type ServerEntry = {
  fetch: (request: Request, env: unknown, ctx: unknown) => Promise<Response> | Response;
};

let serverEntryPromise: Promise<ServerEntry> | undefined;

async function getServerEntry(): Promise<ServerEntry> {
  if (!serverEntryPromise) {
    serverEntryPromise = import("@tanstack/react-start/server-entry").then(
      (m) => (m.default ?? m) as ServerEntry,
    );
  }
  return serverEntryPromise;
}

// h3 swallows in-handler throws into a normal 500 Response with body
// {"unhandled":true,"message":"HTTPError"} — try/catch alone never fires for those.
async function normalizeCatastrophicSsrResponse(response: Response): Promise<Response> {
  if (response.status < 500) return response;
  const contentType = response.headers.get("content-type") ?? "";
  if (!contentType.includes("application/json")) return response;

  const body = await response.clone().text();
  if (!isH3SwallowedErrorBody(body)) return response;

  console.error(consumeLastCapturedError() ?? new Error(`h3 swallowed SSR error: ${body}`));
  return new Response(renderErrorPage(), {
    status: 500,
    headers: { "content-type": "text/html; charset=utf-8" },
  });
}

function isH3SwallowedErrorBody(body: string): boolean {
  try {
    const payload = JSON.parse(body) as { unhandled?: unknown; message?: unknown };
    return payload.unhandled === true && payload.message === "HTTPError";
  } catch {
    return false;
  }
}

function withDocumentHeaders(url: URL, response: Response) {
  if (!response.headers.get("content-type")?.includes("text/html")) return response;
  const result = new Response(response.body, response);
  const preview = isEditorHost(url.hostname);
  if (preview) result.headers.set("X-Robots-Tag", "noindex, nofollow");
  if (preview || response.status >= 500) {
    result.headers.set("Cache-Control", "private, no-store");
    result.headers.set("Referrer-Policy", "no-referrer");
  }
  if (import.meta.env.PROD) restrictDocumentScripts(result.headers, url);
  return result;
}

export default {
  async fetch(request: Request, env: unknown, ctx: unknown) {
    const url = new URL(request.url);
    try {
      const preview = isEditorHost(url.hostname);
      if (url.pathname === "/robots.txt" && ["GET", "HEAD"].includes(request.method)) {
        const rules = showcaseRobots(preview ? null : publicOrigin);
        return new Response(request.method === "HEAD" ? null : rules, {
          headers: {
            "Content-Type": "text/plain; charset=utf-8",
            "Cache-Control": "public, max-age=3600",
          },
        });
      }
      if (!preview && url.pathname === "/sitemap.xml" && ["GET", "HEAD"].includes(request.method)) {
        const xml = showcaseSitemap(publicOrigin);
        if (xml)
          return new Response(request.method === "HEAD" ? null : xml, {
            headers: {
              "Content-Type": "application/xml; charset=utf-8",
              "Cache-Control": "public, max-age=3600",
            },
          });
      }
      const handler = await getServerEntry();
      const response = await handler.fetch(request, env, ctx);
      return withDocumentHeaders(url, await normalizeCatastrophicSsrResponse(response));
    } catch (error) {
      console.error(error);
      return withDocumentHeaders(
        url,
        new Response(renderErrorPage(), {
          status: 500,
          headers: { "content-type": "text/html; charset=utf-8" },
        }),
      );
    }
  },
};
