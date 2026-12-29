import { hydrateRoot } from "react-dom/client";
import { renderToString } from "react-dom/server";
import { ExampleSection } from "./code-example";
import { ComponentIndex } from "./component-index";
import { ProjectDemo } from "./project-demo";
import { act, render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { expect, it, vi } from "vitest";
import { Route } from "../routes/components";

const renders = vi.hoisted(() => ({ menu: vi.fn(() => null), motion: vi.fn(() => null) }));
vi.mock("./menu-components", () => ({ MenuComponents: renders.menu }));
vi.mock("./motion-components", () => ({ MotionComponents: renders.motion }));

const Components = Route.options.component!;

it("filters the component links, announces the result and restores the list on Escape", async () => {
  const user = userEvent.setup();
  render(<Components />);
  const aside = within(screen.getByRole("complementary"));
  const input = aside.getByPlaceholderText("Find a component");
  const navigation = aside.getByRole("navigation", { name: "Components" });
  const links = within(navigation);
  const count = links.getAllByRole("link").length;
  expect(count).toBe(26);
  await user.type(input, "  MuLti  Select ");
  expect(links.getAllByRole("link")).toHaveLength(1);
  expect(links.getByRole("link", { name: "Multi-select" })).toHaveAttribute(
    "href",
    "#multi-select",
  );
  const status = aside.getByRole("status");
  expect(input).toHaveAttribute("aria-controls", navigation.id);
  expect(status).toHaveTextContent("1 of 26");
  await user.type(input, "z");
  expect(links.queryByRole("link")).toBeNull();
  expect(status).toHaveTextContent("No matches");
  await user.keyboard("{Escape}");
  expect(input).toHaveValue("");
  expect(input).toHaveFocus();
  expect(links.getAllByRole("link")).toHaveLength(count);
  expect(status).toHaveTextContent("26");
  await user.tab();
  expect(links.getByRole("link", { name: "Button" })).toHaveFocus();
});

it("keeps search, notes and project typing local to each example", async () => {
  const user = userEvent.setup();
  const { container } = render(<Components />);
  renders.menu.mockClear();
  renders.motion.mockClear();
  const notes = screen.getByRole("textbox", { name: "Project notes" });
  const title = container.querySelector<HTMLInputElement>("#project-title")!;
  await user.type(notes, "sample note");
  await user.type(title, "sample plan");
  await user.type(screen.getByPlaceholderText("Find a component"), "button link");
  expect(notes).toHaveValue("sample note");
  expect(title).toHaveValue("sample plan");
  expect(renders.menu).not.toHaveBeenCalled();
  expect(renders.motion).not.toHaveBeenCalled();
});

it("keeps the project demo local, rejects blank titles and resets the result when edited", async () => {
  const user = userEvent.setup();
  const { container } = render(<Components />);
  const title = container.querySelector<HTMLInputElement>("#project-title")!;
  const form = within(title.form!);
  expect(title).toHaveAttribute("aria-describedby", "project-note");
  await user.type(title, "   ");
  expect(title).toBeInvalid();
  await user.type(title, "sample");
  expect(title).toBeValid();
  await user.click(form.getByRole("button", { name: "Try demo" }));
  expect(form.getByRole("status")).toHaveTextContent("No project was created");
  await user.type(title, " project");
  expect(form.queryByText(/No project was created/)).not.toBeInTheDocument();
  expect(new FormData(title.form!).entries().next().done).toBe(true);
});

it("applies a search entered while the server-rendered index is waiting for JavaScript", async () => {
  const host = document.createElement("div");
  document.body.append(host);
  host.innerHTML = renderToString(<ComponentIndex />);
  const input = host.querySelector<HTMLInputElement>("#component-search")!;
  input.focus();
  input.value = "button link";
  let root: ReturnType<typeof hydrateRoot> | undefined;
  try {
    await act(async () => {
      root = hydrateRoot(host, <ComponentIndex />);
    });
    expect(input).toHaveFocus();
    expect(input).toHaveValue("button link");
    expect(within(host).getAllByRole("link")).toHaveLength(1);
    expect(within(host).getByRole("status")).toHaveTextContent("1 of 26");
    await userEvent.keyboard("{Escape}");
    expect(within(host).getAllByRole("link")).toHaveLength(26);
    expect(input).toHaveValue("");
  } finally {
    await act(async () => root?.unmount());
    host.remove();
  }
});

it("prevents a native project submission before the local handler is available", () => {
  const doc = new DOMParser().parseFromString(renderToString(<ProjectDemo />), "text/html");
  const form = doc.querySelector("form")!;
  expect(form.querySelector("button[type=submit]")?.hasAttribute("disabled")).toBe(true);
  expect(form.querySelector("noscript")?.textContent).toContain("JavaScript");
  render(<ProjectDemo />);
  expect(screen.getByRole("button", { name: "Try demo" })).toBeEnabled();
});

it("returns focus to the linked example when Back leaves the target off screen", () => {
  const { container, unmount } = render(
    <>
      <ComponentIndex />
      <ExampleSection name="Table" description="Example" code="<Table />">
        <p>Rows</p>
      </ExampleSection>
    </>,
  );
  const example = container.querySelector<HTMLElement>("#table")!;
  const scroll = vi.fn();
  example.scrollIntoView = scroll;
  vi.spyOn(example, "getBoundingClientRect").mockReturnValue({ top: 9000 } as DOMRect);
  const original = location.href;
  try {
    history.replaceState(null, "", "#table");
    window.dispatchEvent(new HashChangeEvent("hashchange"));
    expect(example).toHaveFocus();
    expect(scroll).toHaveBeenCalledWith({ block: "start" });
    history.replaceState(null, "", "#unknown");
    window.dispatchEvent(new HashChangeEvent("hashchange"));
    expect(scroll).toHaveBeenCalledTimes(1);
    unmount();
    history.replaceState(null, "", "#table");
    window.dispatchEvent(new HashChangeEvent("hashchange"));
    expect(scroll).toHaveBeenCalledTimes(1);
  } finally {
    history.replaceState(null, "", original);
  }
});
