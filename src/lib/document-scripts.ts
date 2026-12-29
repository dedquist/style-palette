/** Keep framework bootstrap scripts, but prevent injected analytics scripts from
 * loading alongside the app. A separate policy cannot loosen an existing one.
 * The deployed Vite build serves its JavaScript from /assets/ on this origin.
 */
export function restrictDocumentScripts(headers: Headers, url: URL) {
  if (!headers.get("content-type")?.toLowerCase().startsWith("text/html")) return;
  const assets = /^https?:\/\/(?:[a-z0-9.-]+|\[[0-9a-f:]+\])(?::\d+)?$/i.test(url.origin)
    ? " " + url.origin + "/assets/"
    : "";
  headers.append("Content-Security-Policy", "script-src-elem 'unsafe-inline'" + assets);
}
