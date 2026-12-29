import { render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { expect, it, vi } from "vitest";
import { Route } from "../routes/components";
import ExportDialog from "./export-dialog";

vi.mock("./menu-components", () => ({ MenuComponents: () => null }));
vi.mock("./motion-components", () => ({ MotionComponents: () => null }));

const nearest = { block: "nearest", inline: "nearest", behavior: "instant" };

it("brings focused index links into view in both directions", async () => {
  const user = userEvent.setup();
  const Components = Route.options.component!;
  render(<Components />);
  const nav = screen.getByRole("navigation", { name: "Components" });
  const checkbox = within(nav).getByRole("link", { name: "Checkbox" });
  const reveal = vi.spyOn(checkbox, "scrollIntoView");
  within(nav).getByRole("link", { name: "Multi-select" }).focus();
  await user.tab();
  expect(checkbox).toHaveFocus();
  expect(reveal).toHaveBeenCalledWith(nearest);
  await user.tab();
  await user.tab({ shift: true });
  expect(reveal).toHaveBeenCalledTimes(2);
});

it("keeps the export close button reachable after a denied clipboard write", async () => {
  const user = userEvent.setup();
  const onClose = vi.fn();
  render(<ExportDialog palette="cobalt" dark={false} onClose={onClose} restoreFocus={vi.fn()} />);
  const close = await screen.findByRole("button", { name: "Close dialog" });
  const reveal = vi.spyOn(close, "scrollIntoView");
  const copy = vi
    .spyOn(navigator.clipboard, "writeText")
    .mockRejectedValueOnce(new Error("denied"));
  await user.click(screen.getByRole("button", { name: "Copy CSS" }));
  expect(await screen.findByRole("status")).toHaveTextContent("Clipboard unavailable");
  expect(copy).toHaveBeenCalledTimes(1);
  await user.tab();
  expect(close).toHaveFocus();
  expect(reveal).toHaveBeenCalledWith(nearest);
  await user.keyboard("{Escape}");
  expect(onClose).toHaveBeenCalledOnce();
});
