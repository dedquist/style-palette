import { expect, it, vi } from "vitest";
import { exportTokens } from "./export-tokens";
import { palettes } from "./palettes";

// Vitest disables CSS processing. Feed it the real source Vite reads via ?raw.
vi.mock("../design-system/styles/theme.css?raw", async () => {
  const { readFileSync } = await import("node:fs");
  return { default: readFileSync("src/design-system/styles/theme.css", "utf8") };
});

it.each(palettes)("exports both modes for the selected $name palette", ({ id, name }) => {
  const css = exportTokens(id);
  expect(css).toContain(name);
  expect(css).toContain("@theme inline");
  expect(css).toMatch(/:root\s*\{[^}]*--primary:/);
  expect(css).toMatch(/\.dark\s*\{[^}]*--primary:/);
  expect(css).not.toContain("undefined");
});
