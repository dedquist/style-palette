declare global {
  interface Window {
    __lovableReportRuntimeError?: (payload: { message: string }) => void;
  }
}

/**
 * A route can contain a room, invitation or account identifier. Error text and
 * stacks can include request data. The editor only needs a static signal that
 * the root boundary rendered. Release builds never call a reporting hook.
 */
export function reportLovableError() {
  if (!import.meta.env.DEV || typeof window === "undefined") return;
  const host = window.location.hostname;
  const inEditor =
    host.endsWith(".lovableproject.com") ||
    (/^(?:id-)?preview--/.test(host) &&
      (host.endsWith(".lovable.app") || host.endsWith(".lovable.dev")));
  if (!inEditor) return;
  try {
    window.__lovableReportRuntimeError?.({ message: "React root boundary rendered." });
  } catch {
    // A missing or malfunctioning editor must never break the recovery UI.
  }
}
