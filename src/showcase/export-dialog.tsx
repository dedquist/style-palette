import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "../design-system/components/dialog";
import { useEffect, useRef } from "react";
import { Check, Copy } from "lucide-react";
import { Button } from "../design-system/components/button";
import { palettes, type Palette } from "./palettes";
import { useCopyText } from "./use-copy-text";
import { exportTokens } from "./export-tokens";
import { revealKeyboardFocus } from "./reveal-focus";

export default function ExportDialog({
  palette,
  dark,
  onClose,
  restoreFocus,
}: {
  palette: Palette;
  dark: boolean;
  onClose: () => void;
  restoreFocus: () => void;
}) {
  const css = exportTokens(palette);
  const { state, copy } = useCopyText(css);
  const codeBlock = useRef<HTMLPreElement>(null);
  function selectCss() {
    const block = codeBlock.current;
    const selection = window.getSelection();
    if (!block || !selection) return;
    block.focus({ preventScroll: true });
    const range = document.createRange();
    range.selectNodeContents(block);
    selection.removeAllRanges();
    selection.addRange(range);
    block.scrollIntoView({ block: "nearest" });
  }
  const copyHint = useRef<HTMLParagraphElement>(null);
  useEffect(() => {
    if (state === "failed")
      copyHint.current?.scrollIntoView({ block: "nearest", inline: "nearest" });
  }, [state]);
  return (
    <Dialog
      open
      onOpenChange={(open) => {
        if (!open) onClose();
      }}
    >
      <DialogContent
        className="max-h-[calc(100dvh-1rem)] max-w-2xl scroll-p-2 overflow-y-auto overscroll-contain [@media(max-height:26rem)]:gap-2 [@media(max-height:26rem)]:p-3"
        onFocus={revealKeyboardFocus}
        onCloseAutoFocus={(event) => {
          event.preventDefault();
          restoreFocus();
        }}
      >
        <DialogHeader className="pr-10">
          <DialogTitle>Export theme CSS</DialogTitle>
          <DialogDescription>
            {palettes.find((p) => p.id === palette)?.name} ·{" "}
            {dark ? "Dark preview" : "Light preview"}
          </DialogDescription>
        </DialogHeader>
        <pre
          ref={codeBlock}
          tabIndex={0}
          role="region"
          onKeyDown={(event) => {
            if (
              (event.ctrlKey || event.metaKey) &&
              !event.altKey &&
              event.key.toLowerCase() === "a"
            ) {
              event.preventDefault();
              selectCss();
            }
          }}
          aria-label="Theme CSS"
          className="max-h-[55dvh] min-h-16 overflow-auto rounded-md border border-border bg-muted p-4 text-xs leading-relaxed text-foreground [@media(max-height:26rem)]:p-2"
        >
          <code>{css}</code>
        </pre>
        <DialogFooter>
          <p
            ref={copyHint}
            role="status"
            className={state === "failed" ? "text-sm text-muted-foreground" : "sr-only"}
          >
            {state === "failed"
              ? "Clipboard unavailable. Select CSS, then copy it using your device’s copy command."
              : state === "copied"
                ? "CSS copied."
                : null}
          </p>
          {state === "failed" && (
            <Button type="button" variant="outline" onClick={selectCss}>
              Select CSS
            </Button>
          )}
          <Button aria-busy={state === "pending"} onClick={copy}>
            {state === "copied" ? <Check className="size-4" /> : <Copy className="size-4" />}
            {state === "copied" ? "Copied" : "Copy CSS"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
