import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "../design-system/components/dialog";
import { useEffect, useRef, useState } from "react";
import { Check, Copy } from "lucide-react";
import { Button } from "../design-system/components/button";
import { palettes, type Palette } from "./palettes";
import { exportTokens } from "./export-tokens";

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
  const [copied, setCopied] = useState(false);
  const [copyError, setCopyError] = useState(false);
  const timer = useRef<number | undefined>(undefined);
  useEffect(() => () => window.clearTimeout(timer.current), []);
  const css = exportTokens(palette);
  return (
    <Dialog
      open
      onOpenChange={(open) => {
        if (!open) onClose();
      }}
    >
      <DialogContent
        className="max-w-2xl"
        onCloseAutoFocus={(event) => {
          event.preventDefault();
          restoreFocus();
        }}
      >
        <DialogHeader>
          <DialogTitle>Export theme CSS</DialogTitle>
          <DialogDescription>
            {palettes.find((p) => p.id === palette)?.name} ·{" "}
            {dark ? "Dark preview" : "Light preview"}
          </DialogDescription>
        </DialogHeader>
        <pre
          tabIndex={0}
          aria-label="Theme CSS"
          className="max-h-[55vh] overflow-auto rounded-md border border-border bg-muted p-4 text-xs leading-relaxed text-foreground"
        >
          <code>{css}</code>
        </pre>
        <DialogFooter>
          {copyError && (
            <p role="status" className="text-sm text-muted-foreground">
              Clipboard unavailable. Select the CSS above to copy it manually.
            </p>
          )}
          <Button
            onClick={async () => {
              try {
                await navigator.clipboard.writeText(css);
                setCopyError(false);
                setCopied(true);
                window.clearTimeout(timer.current);
                timer.current = window.setTimeout(() => setCopied(false), 2000);
              } catch {
                setCopyError(true);
              }
            }}
          >
            {copied ? <Check className="size-4" /> : <Copy className="size-4" />}
            {copied ? "Copied" : "Copy CSS"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
