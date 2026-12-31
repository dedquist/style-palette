import { useState } from "react";
import { fireEvent, render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, expect, it, vi } from "vitest";
import { MultiSelect, type MultiSelectProps } from "./multi-select";

afterEach(() => vi.restoreAllMocks());

// Radix hides a detached popover. jsdom has no layout, so supply a visible trigger.
function visibleTrigger() {
  vi.spyOn(document.documentElement, "clientWidth", "get").mockReturnValue(390);
  vi.spyOn(document.documentElement, "clientHeight", "get").mockReturnValue(844);
  const trigger = screen.getByRole("button", { name: "Teams" });
  vi.spyOn(trigger, "getBoundingClientRect").mockReturnValue({
    x: 24, y: 100, left: 24, top: 100, width: 240, height: 44, right: 264, bottom: 144,
    toJSON: () => ({}),
  });
  return trigger;
}

function setup(initial: string[], props: Partial<MultiSelectProps> = {}) {
  const onChange = vi.fn();
  const user = userEvent.setup();
  function Field() {
    const [value, setValue] = useState(initial);
    return (
      <>
        <label htmlFor="teams">Teams</label>
        <MultiSelect
          id="teams"
          aria-label="Teams"
          options={[
            { label: "Engineering", value: "build" },
            { label: "Design", value: "design" },
            { label: "Archived", value: "old", disabled: true },
          ]}
          value={value}
          searchPlaceholder="Find teams"
          onValueChange={(next) => {
            setValue(next);
            onChange(next);
          }}
          {...props}
        />
      </>
    );
  }
  render(<Field />);
  return { user, onChange, trigger: visibleTrigger() };
}

it("links the label and validation state to the trigger and names the search controls", async () => {
  const { user, trigger } = setup([], { "aria-invalid": true });
  expect(screen.getByLabelText("Teams")).toBe(trigger);
  expect(trigger).toHaveAttribute("aria-invalid", "true");
  await user.click(trigger);
  const dialog = within(screen.getByRole("dialog", { name: "Teams" }));
  expect(dialog.getByRole("combobox", { name: "Find teams" })).toHaveFocus();
  expect(dialog.getByRole("listbox", { name: "Teams" })).toHaveAttribute(
    "aria-multiselectable",
    "true",
  );
  await user.keyboard("{Escape}");
  expect(trigger).toHaveFocus();
});

it("bounds the popup to the space on its side of the trigger and scrolls only the results", async () => {
  const { user, trigger, onChange } = setup([], {
    options: Array.from({ length: 20 }, (_, n) => ({ value: String(n), label: `Team ${n}` })),
  });
  await user.click(trigger);
  const popup = screen.getByRole("dialog", { name: "Teams" });
  // jsdom has no layout. Check the contract with Radix's collision measurements here.
  expect(popup).toHaveClass("max-h-[var(--radix-popover-content-available-height)]");
  const results = within(popup).getByRole("listbox");
  expect(results).toHaveClass("overflow-y-auto");
  expect(results).not.toContainElement(within(popup).getByRole("combobox"));
  expect(results).not.toContainElement(within(popup).getByRole("button", { name: "Select all" }));
  await user.keyboard("{End}{Enter}");
  expect(onChange).toHaveBeenLastCalledWith(["19"]);
});

it("keeps checked values independent from the highlighted search result", async () => {
  const { user, onChange, trigger } = setup(["design"]);
  await user.click(trigger);
  const option = (name: string) => screen.getByRole("option", { name });
  expect(option("Design")).toHaveAttribute("aria-checked", "true");
  expect(option("Engineering")).toHaveAttribute("aria-checked", "false");
  await user.click(option("Engineering"));
  expect(onChange).toHaveBeenLastCalledWith(["design", "build"]);
  await user.type(screen.getByRole("combobox"), "Design");
  expect(option("Design")).toHaveAttribute("aria-checked", "true");
  await user.keyboard("{Enter}");
  expect(onChange).toHaveBeenLastCalledWith(["build"]);
  expect(option("Design")).toHaveAttribute("aria-checked", "false");
});

it("keeps disabled values intact on individual and bulk edits", async () => {
  const { user, onChange, trigger } = setup(["old"], {
    formatRemoveLabel: (label) => "Remove team " + label,
  });
  expect(screen.getByRole("button", { name: "Remove team Archived" })).toBeDisabled();
  await user.click(trigger);
  expect(screen.getByRole("option", { name: "Archived" })).toHaveAttribute("aria-disabled", "true");
  expect(screen.getByRole("button", { name: "Clear" })).toBeDisabled();
  await user.click(screen.getByRole("button", { name: "Select all" }));
  expect(onChange).toHaveBeenCalledTimes(1);
  expect(onChange).toHaveBeenLastCalledWith(["old", "build", "design"]);
  await user.click(screen.getByRole("button", { name: "Clear" }));
  expect(onChange).toHaveBeenLastCalledWith(["old"]);
});

it("does not offer bulk actions for an empty or loading list", async () => {
  const { user, trigger } = setup([], { options: [], loading: true });
  await user.click(trigger);
  expect(screen.getByRole("button", { name: "Select all" })).toBeDisabled();
  expect(screen.getByRole("button", { name: "Clear" })).toBeDisabled();
});

it("restores the exact match before fuzzy matches after an empty search", async () => {
  const { user, trigger, onChange } = setup([], {
    options: [
      { value: "Sollentuna", label: "Sollentuna" },
      { value: "Solna", label: "Solna" },
      { value: "Stockholm", label: "Stockholm" },
    ],
  });
  await user.click(trigger);
  const search = screen.getByRole("combobox");
  await user.type(search, "zz-not-here");
  expect(screen.getByText("No matches")).toBeInTheDocument();
  fireEvent.change(search, { target: { value: "Solna" } });
  const first = screen.getAllByRole("option")[0]!;
  expect(first).toHaveAccessibleName("Solna");
  expect(search).toHaveAttribute("aria-activedescendant", first.id);
  await user.keyboard("{Enter}");
  expect(onChange).toHaveBeenLastCalledWith(["Solna"]);
});

it("announces the initial result and keeps the active option valid while navigating", async () => {
  const { user, trigger } = setup([]);
  await user.click(trigger);
  const search = screen.getByRole("combobox");
  const active = (name: string) => {
    const option = screen.getByRole("option", { name });
    expect(option).toHaveAttribute("aria-selected", "true");
    expect(search).toHaveAttribute("aria-activedescendant", option.id);
  };
  active("Engineering");
  await user.keyboard("{ArrowDown}");
  active("Design");
  await user.keyboard("{ArrowUp}");
  active("Engineering");
  fireEvent.change(search, { target: { value: "no hits here" } });
  expect(search).not.toHaveAttribute("aria-activedescendant");
  fireEvent.change(search, { target: { value: "Design" } });
  active("Design");
});

it("keeps keyboard focus in the field after removing a selected chip", async () => {
  const { user, trigger, onChange } = setup(["design", "build"]);
  const remove = screen.getByRole("button", { name: "Remove Design" });
  remove.focus();
  await user.keyboard("{Enter}");
  expect(onChange).toHaveBeenLastCalledWith(["build"]);
  expect(remove).not.toBeInTheDocument();
  expect(trigger).toHaveFocus();
  expect(trigger).toHaveAttribute("aria-expanded", "false");
  await user.keyboard("{Enter}");
  expect(screen.getByRole("combobox")).toHaveFocus();
});

it("does not let a search with no matches change hidden choices", async () => {
  const { user, trigger } = setup(["build"]);
  await user.click(trigger);
  await user.type(screen.getByRole("combobox"), "zzz");
  expect(screen.getByText("No matches")).toBeVisible();
  expect(screen.getByRole("button", { name: "Select matches" })).toBeDisabled();
  expect(screen.getByRole("button", { name: "Clear matches" })).toBeDisabled();
});

it.each(["pointer", "keyboard"])(
  "limits bulk edits to selectable matches with %s",
  async (method) => {
    const { user, trigger, onChange } = setup(["old", "outside", "build"], {
      options: [
        { value: "build", label: "Engineering" },
        { value: "design", label: "Studio A" },
        { value: "illustration", label: "Studio B" },
        { value: "hidden", label: "Accounts" },
        { value: "old", label: "Studio C", disabled: true },
      ],
    });
    await user.click(trigger);
    const search = screen.getByRole("combobox");
    await user.type(search, "studio");
    const press = async (name: string) => {
      const action = screen.getByRole("button", { name });
      if (method === "pointer") await user.click(action);
      else {
        action.focus();
        await user.keyboard("{Enter}");
      }
    };
    await press("Select matches");
    expect(onChange).toHaveBeenCalledTimes(1);
    expect(onChange).toHaveBeenLastCalledWith([
      "old",
      "outside",
      "build",
      "design",
      "illustration",
    ]);
    expect(search).toHaveFocus();
    expect(search).toHaveValue("studio");
    await press("Clear matches");
    expect(onChange).toHaveBeenCalledTimes(2);
    expect(onChange).toHaveBeenLastCalledWith(["old", "outside", "build"]);
    expect(search).toHaveFocus();
    expect(screen.getByRole("button", { name: "Clear matches" })).toBeDisabled();
  },
);

it("hides stale options during refresh, retaining the search and previous chips", async () => {
  const user = userEvent.setup();
  const onChange = vi.fn();
  const picker = (loading: boolean) => (
    <MultiSelect
      options={[
        { value: "design", label: "Design" },
        { value: "dev", label: "Development" },
      ]}
      value={["design"]}
      onValueChange={onChange}
      loading={loading}
      aria-label="Teams"
    />
  );
  const ui = render(picker(true));
  expect(screen.getByRole("button", { name: "Remove Design" })).toBeVisible();
  await user.click(visibleTrigger());
  const search = screen.getByRole("combobox");
  await user.type(search, "dev");
  expect(screen.queryByRole("option")).toBeNull();
  expect(screen.getByRole("status")).toHaveTextContent("Loading options");
  expect(screen.getByRole("button", { name: "Select matches" })).toBeDisabled();
  expect(screen.getByRole("button", { name: "Clear matches" })).toBeDisabled();
  await user.keyboard("{Enter}");
  expect(onChange).not.toHaveBeenCalled();
  ui.rerender(picker(false));
  const match = await screen.findByRole("option", { name: "Development" });
  expect(search).toHaveFocus();
  expect(search).toHaveAttribute("aria-activedescendant", match.id);
  await user.keyboard("{Enter}");
  expect(onChange).toHaveBeenLastCalledWith(["design", "dev"]);
});
