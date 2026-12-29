import { hydrateRoot } from "react-dom/client";
import { renderToString } from "react-dom/server";
import { ExampleSection } from "./code-example";
import { act, render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { expect, it, vi } from "vitest";
import { Route } from "../routes/components";
import ExportDialog from "./export-dialog";

vi.mock("./menu-components", () => ({ MenuComponents: () => null }));
vi.mock("./motion-components", () => ({ MotionComponents: () => null }));

it("replaces a previous copy confirmation when a later export is denied", async () => {
  const user = userEvent.setup();
  const write = vi
    .spyOn(navigator.clipboard, "writeText")
    .mockResolvedValueOnce()
    .mockRejectedValueOnce(new Error("denied"));
  render(<ExportDialog palette="emerald" dark={false} onClose={vi.fn()} restoreFocus={vi.fn()} />);
  const trigger = await screen.findByRole("button", { name: "Copy CSS" });
  await user.click(trigger);
  expect(trigger).toHaveTextContent("Copied");
  await user.click(trigger);
  expect(await screen.findByText(/Clipboard unavailable/)).toBeVisible();
  expect(trigger).toHaveTextContent("Copy CSS");
  expect(trigger).toHaveFocus();
  expect(write).toHaveBeenCalledTimes(2);
});

it("keeps copy feedback local and allows retry without losing keyboard focus", async () => {
  const user = userEvent.setup();
  const write = vi
    .spyOn(navigator.clipboard, "writeText")
    .mockRejectedValueOnce(new Error("denied"))
    .mockResolvedValueOnce();
  const Components = Route.options.component!;
  const { container } = render(<Components />);
  const target = within(container.querySelector<HTMLElement>("section#button")!);
  await user.click(target.getByText("View code", { exact: false }));
  const code = target.getByRole("region", { name: /Button code/ });
  expect(code).toHaveAttribute("tabindex", "0");
  expect(write).not.toHaveBeenCalled();
  const trigger = await target.findByRole("button", { name: "Copy example for Button" });
  trigger.focus();
  await user.keyboard("{Enter}");
  expect(await target.findByText(/Clipboard unavailable/)).toBeVisible();
  expect(trigger).toHaveFocus();
  expect(screen.getAllByText(/Clipboard unavailable/)).toHaveLength(1);
  await user.keyboard("{Enter}");
  expect(target.getByRole("status")).toHaveTextContent("Copied");
  expect(target.queryByText(/Clipboard unavailable/)).not.toBeInTheDocument();
  expect(write).toHaveBeenCalledTimes(2);
  expect(write).toHaveBeenLastCalledWith(code.textContent);
});

it("selects only the theme CSS after a denied write, including keyboard select-all", async () => {
  const user = userEvent.setup();
  const write = vi.spyOn(navigator.clipboard, "writeText").mockRejectedValue(new Error("denied"));
  render(<ExportDialog palette="emerald" dark onClose={vi.fn()} restoreFocus={vi.fn()} />);
  await user.click(screen.getByRole("button", { name: "Copy CSS" }));
  const css = screen.getByLabelText("Theme CSS");
  await user.click(screen.getByRole("button", { name: "Select CSS" }));
  expect(css).toHaveFocus();
  const selection = window.getSelection()!;
  expect(selection.toString()).toBe(css.textContent);
  selection.removeAllRanges();
  await user.keyboard("{Control>}a{/Control}");
  expect(selection.toString()).toBe(css.textContent);
  expect(write).toHaveBeenCalledOnce();
  selection.removeAllRanges();
});

it("serves the code immediately and attaches copy only for open examples, even before hydration", async () => {
  const sample = (
    <ExampleSection name="Button" description="Example" code="<Button />">
      Demo
    </ExampleSection>
  );
  const root = document.createElement("div");
  root.innerHTML = renderToString(sample);
  const details = root.querySelector("details")!;
  expect(details.querySelector("pre code")?.textContent).toBe("<Button />");
  expect(details.querySelector("button")).toBeNull();
  details.open = true;
  let app: ReturnType<typeof hydrateRoot> | undefined;
  try {
    await act(async () => {
      app = hydrateRoot(root, sample);
    });
    expect(details.open).toBe(true);
    expect(details.querySelector("button")?.textContent).toContain("Copy example");
    await act(async () => {
      details.open = false;
      details.dispatchEvent(new Event("toggle"));
    });
    expect(details.querySelector("button")).toBeNull();
    expect(details.querySelector("pre code")?.textContent).toBe("<Button />");
  } finally {
    await act(async () => app?.unmount());
  }
});
