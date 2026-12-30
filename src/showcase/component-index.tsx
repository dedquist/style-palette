import { useCallback, useEffect, useState } from "react";
import { Search } from "lucide-react";
import { Input } from "../design-system/components/input";
import { revealKeyboardFocus } from "./reveal-focus";

const names = [
  "Button",
  "Button link",
  "Dropdown menu",
  "Radio menu",
  "Command",
  "Alert dialog",
  "Touch size",
  "Select",
  "Multi-select",
  "Checkbox",
  "Table",
  "Toggle group",
  "Nav menu",
  "Nav icons",
  "Choice dialog",
  "Lightbox",
  "Input",
  "Badge",
  "Card",
  "Switch",
  "Textarea",
  "Sheet",
  "Dialog",
  "Accordion",
  "Collapsible",
  "Popover",
  "Tooltip",
  "Tabs",
  "Toast",
  "Skeleton",
  "Progress",
];

const normalize = (text: string) =>
  text
    .trim()
    .toLowerCase()
    .replace(/[\s-]+/g, " ");

export function ComponentIndex() {
  const [query, setQuery] = useState("");
  // The input can be edited before hydration. Read its current value once on attachment.
  const attachSearch = useCallback((input: HTMLInputElement | null) => {
    if (input?.value) setQuery(input.value);
  }, []);
  // Back can restore the scroll position of the index link instead of its example.
  // Limit this to fragment changes, leaving reloads and normal page scrolling alone.
  useEffect(() => {
    function revealExample() {
      const target = document.getElementById(window.location.hash.slice(1));
      if (!target?.matches("section[data-component-example]")) return;
      target.focus({ preventScroll: true });
      const { top } = target.getBoundingClientRect();
      if (top < 0 || top >= window.innerHeight) target.scrollIntoView({ block: "start" });
    }
    window.addEventListener("hashchange", revealExample);
    return () => window.removeEventListener("hashchange", revealExample);
  }, []);

  const term = normalize(query);
  const results = term ? names.filter((name) => normalize(name).includes(term)) : names;
  const count = term ? `${results.length} of ${names.length}` : names.length;
  return (
    <aside className="min-w-0 lg:sticky lg:top-28 lg:self-start">
      <div className="flex flex-wrap items-center justify-between gap-1 text-xs text-muted-foreground">
        <label htmlFor="component-search" className="font-semibold uppercase">
          Components
        </label>
        <span role="status" aria-atomic="true">
          {results.length ? (
            <>
              {count}
              <span className="sr-only"> components</span>
            </>
          ) : (
            "No matches"
          )}
        </span>
      </div>
      <noscript>Browse the links below. Search requires JavaScript.</noscript>
      <div className="relative mt-3 min-w-0 [@media(scripting:none)]:hidden">
        <Search
          aria-hidden="true"
          className="pointer-events-none absolute left-3 top-3 size-4 text-muted-foreground"
        />
        <Input
          ref={attachSearch}
          id="component-search"
          type="search"
          autoComplete="off"
          value={query}
          onChange={(event) => setQuery(event.target.value)}
          onKeyDown={(event) => {
            if (event.key === "Escape" && !event.nativeEvent.isComposing && query) {
              event.preventDefault();
              setQuery("");
            }
          }}
          aria-controls="component-links"
          placeholder="Find a component"
          className="pl-9"
        />
      </div>
      <nav
        id="component-links"
        aria-label="Components"
        onFocus={revealKeyboardFocus}
        className="mt-4 flex max-w-full scroll-p-3 gap-1 overflow-x-auto p-1 lg:max-h-[max(8rem,calc(100dvh-14rem))] lg:flex-col lg:overflow-y-auto"
      >
        {results.map((name) => (
          <a
            key={name}
            href={"#" + name.toLowerCase().replaceAll(" ", "-")}
            className="shrink-0 rounded-md px-3 py-2 text-sm text-muted-foreground hover:bg-muted hover:text-foreground"
          >
            {name}
          </a>
        ))}
      </nav>
    </aside>
  );
}
