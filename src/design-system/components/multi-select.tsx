import { useLayoutEffect, useMemo, useRef, useState } from "react";
import {
  Command,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
  defaultFilter,
  useCommandState,
} from "cmdk";
import { Check, ChevronDown, Search, X } from "lucide-react";
import { cn } from "../lib";
import { Popover, PopoverContent, PopoverTrigger } from "./popover";
import { Badge } from "./badge";
import { Button } from "./button";
import { Skeleton } from "./skeleton";

export interface MultiSelectOption {
  value: string;
  label: string;
  hint?: string;
  disabled?: boolean;
}

/** Use when several values must be picked from a list long enough to need search, such as members, areas, or queues. Example: <MultiSelect options={options} value={value} onValueChange={setValue} aria-label="Team members" />. Do not use for one value out of a short list; use Select, or ToggleGroup when all options should stay visible. */
export interface MultiSelectProps {
  options: MultiSelectOption[];
  value: string[];
  onValueChange: (value: string[]) => void;
  placeholder?: string;
  searchPlaceholder?: string;
  emptyMessage?: string;
  loadingMessage?: string;
  selectMatchesLabel?: string;
  clearMatchesLabel?: string;
  selectAllLabel?: string;
  clearLabel?: string;
  formatRemoveLabel?: (label: string) => string;
  formatOverflow?: (count: number) => string;
  maxChips?: number;
  showCount?: boolean;
  disabled?: boolean;
  loading?: boolean;
  id?: string;
  "aria-label"?: string;
  "aria-labelledby"?: string;
  "aria-describedby"?: string;
  "aria-invalid"?: boolean;
  className?: string;
}

const defaultRemoveLabel = (label: string) => `Remove ${label}`;
const defaultOverflow = (count: number) => `+${count} more`;

// cmdk can look up the first highlighted item's ID before React mounts it.
// Resolve it from this input's own list once the options are in the DOM.
function SearchInput({
  inputRef: ref,
  ...props
}: React.ComponentProps<typeof CommandInput> & {
  inputRef: React.RefObject<HTMLInputElement | null>;
}) {
  const highlighted = useCommandState((state) => state.value);
  const reportedId = useCommandState((state) => state.selectedItemId);
  useLayoutEffect(() => {
    const input = ref.current;
    const listId = input?.getAttribute("aria-controls");
    if (!input || !listId) return;
    const list = input.ownerDocument.getElementById(listId);
    const active = list?.querySelector('[role="option"][aria-selected="true"]');
    if (active?.id === input.getAttribute("aria-activedescendant")) return;
    if (active?.id) input.setAttribute("aria-activedescendant", active.id);
    else input.removeAttribute("aria-activedescendant");
  }, [ref, highlighted, reportedId, props.value]);
  return <CommandInput {...props} ref={ref} />;
}

export function MultiSelect({
  options,
  value,
  onValueChange,
  placeholder = "Select items",
  searchPlaceholder = "Search",
  emptyMessage = "No matches",
  loadingMessage = "Loading options",
  selectAllLabel,
  clearLabel,
  selectMatchesLabel = selectAllLabel ?? "Select matches",
  clearMatchesLabel = clearLabel ?? "Clear matches",
  formatRemoveLabel = defaultRemoveLabel,
  formatOverflow = defaultOverflow,
  maxChips = 3,
  showCount = false,
  disabled,
  loading,
  className,
  ...aria
}: MultiSelectProps) {
  const trigger = useRef<HTMLButtonElement>(null);
  const search = useRef<HTMLInputElement>(null);
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");
  const byValue = useMemo(
    () => new Map(options.map((option) => [option.value, option])),
    [options],
  );
  // cmdk sorts mounted items. Rank before rendering so a search that follows
  // an empty list also puts the best match first when Enter is pressed.
  const results = useMemo(() => {
    if (loading) return [];
    const term = query.trim();
    if (!term) return options;
    return options
      .map((option) => ({
        option,
        score: defaultFilter(option.value, term, [option.label]),
      }))
      .filter(({ score }) => score > 0)
      .sort((a, b) => b.score - a.score)
      .map(({ option }) => option);
  }, [loading, options, query]);
  const selected = value
    .map((item) => byValue.get(item))
    .filter((option): option is MultiSelectOption => Boolean(option));
  const visible = selected.slice(0, maxChips);
  const hiddenCount = selected.length - visible.length;

  const toggle = (option: MultiSelectOption) => {
    if (option.disabled) return;
    onValueChange(
      value.includes(option.value)
        ? value.filter((item) => item !== option.value)
        : [...value, option.value],
    );
  };
  const fieldLabel = aria["aria-label"] ?? placeholder;
  // Edit only visible, enabled matches. Keep values outside this result set,
  // including disabled choices and those missing from a partial response.
  const matching = new Set(
    results.filter((option) => !option.disabled).map((option) => option.value),
  );
  const checkedMatches = value.filter((id) => matching.has(id));
  function editMatches(select: boolean) {
    // The pressed button becomes disabled. Keep keyboard focus in this field.
    search.current?.focus({ preventScroll: true });
    onValueChange(
      select ? [...new Set([...value, ...matching])] : value.filter((id) => !matching.has(id)),
    );
  }

  return (
    <Popover open={disabled ? false : open} onOpenChange={setOpen}>
      <div
        className={cn(
          "relative min-h-10 w-full rounded-md border border-input bg-card text-sm text-foreground",
          disabled && "cursor-not-allowed opacity-40",
          aria["aria-invalid"] && "border-destructive",
          className,
        )}
      >
        <div className="flex flex-wrap items-center gap-1.5 py-1.5 pl-3 pr-9">
          {visible.map((option) => (
            <span
              key={option.value}
              className="motion-content inline-flex max-w-full items-center gap-1 rounded-sm bg-secondary py-0.5 pl-2 pr-1 text-xs font-medium text-secondary-foreground"
            >
              <span className="truncate">{option.label}</span>
              <button
                type="button"
                disabled={disabled || option.disabled}
                onClick={(event) => {
                  event.stopPropagation();
                  // The chip disappears when removed. Keep keyboard focus in this field.
                  if (event.currentTarget === event.currentTarget.ownerDocument.activeElement) {
                    trigger.current?.focus();
                  }
                  toggle(option);
                }}
                aria-label={formatRemoveLabel(option.label)}
                className="motion-fast relative z-10 flex size-6 shrink-0 items-center justify-center rounded-sm text-muted-foreground outline-none hover:bg-muted hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring"
              >
                <X className="size-3" aria-hidden="true" />
              </button>
            </span>
          ))}
          {hiddenCount > 0 && (
            <Badge variant="outline" className="text-xs">
              {formatOverflow(hiddenCount)}
            </Badge>
          )}
          {showCount && selected.length > 0 && (
            <Badge variant="secondary" className="text-xs">
              {selected.length}
            </Badge>
          )}
          {selected.length === 0 && (
            <span className="py-0.5 text-muted-foreground">{placeholder}</span>
          )}
        </div>
        <ChevronDown
          className="pointer-events-none absolute right-3 top-3 size-4 text-muted-foreground"
          aria-hidden="true"
        />
        <PopoverTrigger asChild>
          <button
            ref={trigger}
            type="button"
            id={aria.id}
            disabled={disabled}
            aria-invalid={aria["aria-invalid"]}
            aria-label={fieldLabel}
            aria-labelledby={aria["aria-labelledby"]}
            aria-describedby={aria["aria-describedby"]}
            className="absolute inset-0 rounded-md outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background"
          />
        </PopoverTrigger>
      </div>
      <PopoverContent
        aria-label={fieldLabel}
        aria-labelledby={aria["aria-labelledby"]}
        align="start"
        className="w-[min(20rem,calc(100vw-2rem))] p-0"
      >
        <Command
          label={searchPlaceholder}
          shouldFilter={false}
          className="flex max-h-[min(24rem,calc(100vh-8rem))] flex-col overflow-hidden text-sm"
        >
          <div className="relative flex items-center border-b border-border">
            <Search
              className="pointer-events-none absolute left-3 size-3.5 text-muted-foreground"
              aria-hidden="true"
            />
            <SearchInput
              inputRef={search}
              placeholder={searchPlaceholder}
              value={query}
              onValueChange={setQuery}
              className="motion-fast h-9 w-full bg-transparent pl-9 pr-3 text-base md:text-sm outline-none focus-visible:outline-none focus-visible:inset-ring-2 focus-visible:inset-ring-ring/60"
            />
          </div>
          <CommandList
            label={fieldLabel}
            aria-labelledby={aria["aria-labelledby"]}
            aria-multiselectable="true"
            aria-busy={loading}
            className="min-h-0 flex-1 overflow-y-auto p-1"
          >
            <CommandEmpty className="py-6 text-center text-sm text-muted-foreground">
              <span role="status">{loading ? loadingMessage : emptyMessage}</span>
            </CommandEmpty>
            {loading && (
              <div aria-hidden="true" className="space-y-2 p-2">
                {[0, 1, 2].map((row) => (
                  <Skeleton key={row} className="h-6 w-full" />
                ))}
              </div>
            )}
            {/* cmdk sets both data flags to "true" or "false". Its active result is
              separate from the values checked by the user. */}
            <CommandGroup>
              {results.map((option) => (
                <CommandItem
                  key={option.value}
                  aria-checked={value.includes(option.value)}
                  value={option.value}
                  disabled={Boolean(option.disabled)}
                  onSelect={() => toggle(option)}
                  className="flex cursor-pointer select-none items-center gap-2 rounded-sm px-2 py-1.5 outline-none data-[disabled=true]:pointer-events-none data-[disabled=true]:opacity-50 data-[selected=true]:bg-accent data-[selected=true]:text-accent-foreground"
                >
                  <span
                    className={cn(
                      "flex size-4 shrink-0 items-center justify-center rounded-sm border border-input",
                      value.includes(option.value) &&
                        "border-primary bg-primary text-primary-foreground",
                    )}
                    aria-hidden="true"
                  >
                    {value.includes(option.value) && <Check className="motion-check size-3" />}
                  </span>
                  <span className="min-w-0 flex-1 truncate">{option.label}</span>
                  {option.hint && (
                    <span className="shrink-0 text-xs tabular-nums text-muted-foreground">
                      {option.hint}
                    </span>
                  )}
                </CommandItem>
              ))}
            </CommandGroup>
          </CommandList>
          <div
            className="flex flex-wrap items-center justify-between gap-2 border-t border-border p-2"
            onKeyDown={(event) => {
              // cmdk otherwise converts Enter on a button into a single-option toggle.
              if (event.key === "Enter") event.stopPropagation();
            }}
          >
            <Button
              type="button"
              size="sm"
              variant="ghost"
              disabled={disabled || checkedMatches.length === matching.size}
              onClick={() => editMatches(true)}
            >
              {query.trim() ? selectMatchesLabel : (selectAllLabel ?? "Select all")}
            </Button>
            <Button
              type="button"
              size="sm"
              variant="ghost"
              disabled={disabled || !checkedMatches.length}
              onClick={() => editMatches(false)}
            >
              {query.trim() ? clearMatchesLabel : (clearLabel ?? "Clear")}
            </Button>
          </div>
        </Command>
      </PopoverContent>
    </Popover>
  );
}
