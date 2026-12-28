import { useEffect, useState } from "react";

type ExportView = typeof import("./export-dialog").default;
type Phase = "idle" | "loading" | "failed" | "open";

export function useExportDialog(pathname: string) {
  const [Dialog, setDialog] = useState<ExportView | null>(null);
  const [phase, setPhase] = useState<Phase>("idle");

  useEffect(() => setPhase("idle"), [pathname]);

  useEffect(() => {
    if (phase !== "loading" && phase !== "failed") return;
    let active = true;
    const cancel = () => {
      active = false;
      setPhase("idle");
    };
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape" || event.key === "Tab") cancel();
    };

    // Keep the current page usable during a slow or failed import. A late
    // response must not move focus after the visitor has moved on.
    document.addEventListener("keydown", onKey);
    document.addEventListener("pointerdown", cancel);
    document.addEventListener("focusin", cancel);
    if (phase === "loading") {
      void import("./export-dialog").then(
        (module) => {
          if (!active) return;
          setDialog(() => module.default);
          setPhase("open");
        },
        () => {
          if (active) setPhase("failed");
        },
      );
    }
    return () => {
      active = false;
      document.removeEventListener("keydown", onKey);
      document.removeEventListener("pointerdown", cancel);
      document.removeEventListener("focusin", cancel);
    };
  }, [phase]);

  return {
    ExportDialog: phase === "open" ? Dialog : null,
    status:
      phase === "loading"
        ? "Loading CSS export…"
        : phase === "failed"
          ? "Couldn’t load CSS export. Check your connection and reload the page to try again."
          : null,
    open: () => setPhase(Dialog ? "open" : "loading"),
    close: () => setPhase("idle"),
  };
}
