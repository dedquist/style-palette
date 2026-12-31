import { render, screen, waitFor, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { expect, it, vi } from "vitest";
import { ExtraComponents } from "./extra-components";

it("does not scroll to the inline list on mount but keeps keyboard selection working", async () => {
  const user = userEvent.setup();
  const scroll = vi.spyOn(Element.prototype, "scrollIntoView");
  try {
    render(<ExtraComponents />);
    expect(scroll).not.toHaveBeenCalled();
    const input = screen.getByRole("combobox", { name: "Quick search" });
    await user.click(input);
    const option = screen.getByRole("option", { name: "Documents" });
    expect(input).toHaveAttribute("aria-activedescendant", option.id);
    await user.keyboard("{Enter}");
    expect(screen.getByText("Picked: Documents")).toBeInTheDocument();
    await user.keyboard("{ArrowDown}{Enter}");
    expect(screen.getByText("Picked: Settings")).toBeInTheDocument();
    expect(scroll).toHaveBeenCalled();
  } finally {
    scroll.mockRestore();
  }
});

it("returns to the inline command input when the palette takes focus before Radix autofocus", async () => {
  const user = userEvent.setup();
  render(<ExtraComponents />);
  const inline = screen.getByRole("combobox", { name: "Quick search" });
  await user.click(inline);
  await user.keyboard("{ArrowDown}");
  const selected = inline.getAttribute("aria-activedescendant");
  expect(selected).toBeTruthy();
  await user.keyboard("{Control>}k{/Control}");
  const dialog = await screen.findByRole("dialog");
  const search = within(dialog).getByRole("combobox", { name: "Search commands" });
  expect(search).toHaveFocus();
  expect(search).toHaveAttribute(
    "aria-activedescendant",
    within(dialog).getByRole("option", { name: "Documents" }).id,
  );
  expect(inline).toHaveAttribute("aria-activedescendant", selected);
  await user.keyboard("{Escape}");
  await waitFor(() => expect(inline).toHaveFocus());
});
