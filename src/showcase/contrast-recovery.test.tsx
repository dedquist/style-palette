import { render, screen } from "@testing-library/react";
import { afterEach, expect, it, vi } from "vitest";
import { Route } from "../routes/colors";

const Colors = Route.options.component!;

afterEach(() => {
  vi.restoreAllMocks();
  document.documentElement.classList.remove("dark");
});

it("reports an unavailable canvas without leaving results loading", () => {
  vi.spyOn(HTMLCanvasElement.prototype, "getContext").mockReturnValue(null);
  render(<Colors />);
  expect(screen.getByRole("status")).toHaveTextContent(/contrast results are unavailable/i);
  expect(screen.queryByText(/Calculating/)).toBeNull();
  expect(screen.queryByRole("cell")).toBeNull();
});

it("keeps the preview dark and removes measurement elements when pixel access is denied", () => {
  document.documentElement.classList.add("dark");
  const read = vi.fn(() => {
    throw new DOMException("Pixel access blocked", "SecurityError");
  });
  vi.spyOn(HTMLCanvasElement.prototype, "getContext").mockReturnValue({
    clearRect: vi.fn(),
    fillRect: vi.fn(),
    getImageData: read,
  } as unknown as CanvasRenderingContext2D);
  vi.spyOn(window, "getComputedStyle").mockReturnValue({
    getPropertyValue: () => "#123456",
  } as unknown as CSSStyleDeclaration);
  render(<Colors />);
  expect(read).toHaveBeenCalledOnce();
  expect(document.documentElement).toHaveClass("dark");
  expect(document.body.querySelector("[hidden][data-palette]")).toBeNull();
  expect(screen.getByText(/contrast results are unavailable/i)).toBeInTheDocument();
});
