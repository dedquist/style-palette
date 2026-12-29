import { Check, ChevronDown, Copy } from "lucide-react";
import { useEffect, useRef, useState, type ReactNode } from "react";
import { Button } from "../design-system/components/button";
import { useCopyText } from "./use-copy-text";

export function ExampleSection({
  name,
  description,
  children,
  code,
}: {
  name: string;
  description: string;
  children: ReactNode;
  code: string;
}) {
  const id = name.toLowerCase().replaceAll(" ", "-");
  return (
    <section
      id={id}
      data-component-example=""
      tabIndex={-1}
      className="border-t border-border py-10"
    >
      <div className="mb-7">
        <p className="text-xs font-medium text-primary">@refined/{id}</p>
        <h2 className="mt-2 font-display text-2xl font-semibold">{name}</h2>
        <p className="mt-2 max-w-2xl text-sm text-muted-foreground">{description}</p>
      </div>
      {children}
      <CodeExample name={name} code={code} />
    </section>
  );
}

type Sample = { name: string; code: string };

function CodeExample({ name, code }: Sample) {
  const [open, setOpen] = useState(false);
  const details = useRef<HTMLDetailsElement>(null);
  useEffect(() => {
    // A reader can expand native details before hydration has attached onToggle.
    if (details.current?.open) setOpen(true);
  }, []);

  return (
    <details
      ref={details}
      onToggle={(event) => setOpen(event.currentTarget.open)}
      className="group mt-6 border-t border-border pt-4"
    >
      <summary className="flex cursor-pointer list-none items-center gap-2 text-xs font-medium text-muted-foreground hover:text-foreground">
        View code<span className="sr-only"> for {name}</span>
        <ChevronDown
          aria-hidden="true"
          className="size-3 transition-transform group-open:rotate-180"
        />
      </summary>
      <pre
        role="region"
        aria-label={name + " code"}
        tabIndex={0}
        className="mt-4 overflow-x-auto rounded-md bg-muted p-4 font-mono text-xs leading-relaxed text-foreground focus-visible:ring-2 focus-visible:ring-ring"
      >
        <code>{code}</code>
      </pre>
      {open && <CopySample name={name} code={code} />}
    </details>
  );
}

function CopySample({ name, code }: Sample) {
  const { state, copy } = useCopyText(code);
  const status = useRef<HTMLParagraphElement>(null);
  useEffect(() => {
    if (state === "failed") status.current?.scrollIntoView({ block: "nearest", inline: "nearest" });
  }, [state]);

  return (
    <div className="mt-2 flex flex-wrap items-center gap-2">
      <Button
        type="button"
        variant="outline"
        size="sm"
        aria-busy={state === "pending"}
        onClick={copy}
      >
        {state === "copied" ? (
          <Check aria-hidden="true" className="size-4" />
        ) : (
          <Copy aria-hidden="true" className="size-4" />
        )}
        Copy example<span className="sr-only"> for {name}</span>
      </Button>
      <p ref={status} role="status" className="text-sm text-muted-foreground">
        {state === "failed"
          ? "Clipboard unavailable. Select the code above to copy it manually."
          : state === "copied"
            ? "Copied"
            : null}
      </p>
    </div>
  );
}
