import { act, render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import type { ReactNode } from "react";
import { afterEach, expect, it, vi } from "vitest";
import { ShowcaseLayout } from "./layout";

vi.mock("@tanstack/react-router", () => ({
  useRouterState: () => "/",
  Link: ({ to, children }: { to: string; children: ReactNode }) => <a href={to}>{children}</a>,
}));

afterEach(() => vi.doUnmock("./export-dialog"));

function showPage() {
  const user = userEvent.setup();
  render(
    <ShowcaseLayout>
      <h1>Overview</h1>
    </ShowcaseLayout>,
  );
  return user;
}

it.each(["{Escape}", "{Tab}"])(
  "cancels a pending export with %s before it can steal focus",
  async (key) => {
    let finish!: () => void;
    const pending = new Promise<void>((resolve) => {
      finish = resolve;
    });
    vi.doMock("./export-dialog", async () => {
      await pending;
      return { default: () => <div role="dialog" /> };
    });
    const user = showPage();
    const menu = screen.getByRole("button", { name: "Open navigation" });
    await user.click(menu);
    const nav = screen.getByRole("navigation", { name: "Mobile navigation" });
    await user.click(within(nav).getByRole("button", { name: "Export CSS" }));
    expect(await screen.findByRole("status")).toHaveTextContent("Loading CSS export");
    expect(menu).toHaveFocus();
    await user.keyboard(key);
    expect(screen.queryByText(/Loading CSS export/)).not.toBeInTheDocument();
    const focus = document.activeElement;
    await act(async () => {
      finish();
      await pending;
    });
    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
    expect(document.activeElement).toBe(focus);
  },
);

it("keeps the showcase and the export button usable if the chunk fails", async () => {
  vi.doMock("./export-dialog", () => {
    throw new Error("unavailable");
  });
  const user = showPage();
  const trigger = screen.getByRole("button", { name: "Export CSS" });
  await user.click(trigger);
  expect(await screen.findByText(/couldn.t load CSS export/i)).toBeVisible();
  expect(screen.getByRole("heading", { name: "Overview" })).toBeVisible();
  expect(trigger).toHaveFocus();
  await user.keyboard("{Escape}");
  expect(screen.queryByText(/couldn.t load CSS export/i)).not.toBeInTheDocument();
});
