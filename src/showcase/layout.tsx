import { ShowcaseFooter } from "./showcase-footer";
import { NavItem, NavMenu } from "../design-system/components/nav-menu";
import { Link, useRouterState } from "@tanstack/react-router";
import { useEffect, useRef, useState, type ReactNode } from "react";
import { ArrowUpRight, ChevronDown, Code2, Menu, Moon, Sun } from "lucide-react";
import { Button } from "../design-system/components/button";
import { palettes, type Palette } from "./palettes";
import { useExportDialog } from "./use-export-dialog";

type MotionLevel = "subtle" | "expressive" | "none";
type MotionSpeed = "slow" | "normal" | "fast";
const links = [
  ["/", "Overview"],
  ["/colors", "Colors"],
  ["/typography", "Typography"],
  ["/components", "Components"],
] as const;
export function ShowcaseLayout({ children }: { children: ReactNode }) {
  const pathname = useRouterState({ select: (s) => s.location.pathname });
  const [palette, setPalette] = useState<Palette>("cobalt");
  const [dark, setDark] = useState(false);
  const [menu, setMenu] = useState(false);
  const { ExportDialog, status, open, close } = useExportDialog(pathname);
  const menuButton = useRef<HTMLButtonElement>(null);
  const exportButton = useRef<HTMLButtonElement>(null);
  const navigation = links.map(([href, label]) => (
    <NavItem asChild active={pathname === href} key={href}>
      <Link to={href}>{label}</Link>
    </NavItem>
  ));
  useEffect(() => {
    if (!menu) return;
    const escape = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setMenu(false);
        menuButton.current?.focus();
      }
    };
    document.addEventListener("keydown", escape);
    return () => document.removeEventListener("keydown", escape);
  }, [menu]);

  const [motion, setMotion] = useState<MotionLevel>("subtle");
  const [motionSpeed, setMotionSpeed] = useState<MotionSpeed>("normal");
  useEffect(() => {
    document.documentElement.dataset["palette"] = palette;
    document.documentElement.classList.toggle("dark", dark);
  }, [palette, dark]);
  useEffect(() => {
    document.documentElement.dataset["motion"] = motion;
    document.documentElement.dataset["motionSpeed"] = motionSpeed;
  }, [motion, motionSpeed]);
  useEffect(() => {
    setMenu(false);
  }, [pathname]);
  return (
    <div className="min-h-dvh bg-background text-foreground">
      <a
        href="#showcase-main"
        className="sr-only focus:not-sr-only focus:fixed focus:top-2 focus:left-2 focus:z-50 focus:rounded-md focus:bg-background focus:px-4 focus:py-2 focus:text-foreground"
      >
        Skip to content
      </a>
      <header className="sticky top-0 z-30 border-b border-border bg-background/95 backdrop-blur-xl [@media(scripting:none)]:static">
        <div className="mx-auto flex h-16 max-w-[1440px] items-center gap-3 px-3 sm:gap-5 sm:px-5 md:px-10 [@media(scripting:none)]:h-auto [@media(scripting:none)]:flex-wrap [@media(scripting:none)]:gap-2 [@media(scripting:none)]:py-2">
          <Link
            to="/"
            className="flex shrink-0 items-center gap-3 font-display text-lg font-semibold text-foreground"
          >
            <span
              aria-hidden="true"
              className="flex size-8 items-center justify-center rounded-md bg-primary text-primary-foreground text-base"
            >
              R
            </span>
            <span className="sr-only sm:not-sr-only">
              Refined<span className="text-muted-foreground"> / System</span>
            </span>
          </Link>
          <div className="hidden h-5 w-px bg-border xl:block" />
          <NavMenu
            className="hidden xl:flex [@media(scripting:none)]:flex [@media(scripting:none)]:flex-wrap [@media(scripting:none)]:overflow-visible"
            aria-label="Main navigation"
          >
            {navigation}
          </NavMenu>
          <div className="ml-auto flex min-w-0 items-center gap-1 sm:gap-2 [@media(scripting:none)]:hidden">
            <div className="relative min-w-0">
              <select
                aria-label="Color palette"
                value={palette}
                onChange={(e) => setPalette(e.target.value as Palette)}
                className="h-9 max-w-full appearance-none rounded-md border border-input bg-card pl-3 pr-8 text-xs font-medium text-foreground outline-none focus-visible:ring-2 focus-visible:ring-ring"
              >
                {palettes.map((p) => (
                  <option key={p.id} value={p.id}>
                    {p.name}
                  </option>
                ))}
              </select>
              <ChevronDown className="pointer-events-none absolute right-2 top-2.5 size-4 text-muted-foreground" />
            </div>
            <div className="relative hidden xl:block">
              <select
                aria-label="Motion level"
                value={motion}
                onChange={(e) => setMotion(e.target.value as MotionLevel)}
                className="h-9 max-w-full appearance-none rounded-md border border-input bg-card pl-3 pr-8 text-xs font-medium text-foreground outline-none focus-visible:ring-2 focus-visible:ring-ring"
              >
                <option value="subtle">Subtle motion</option>
                <option value="expressive">Expressive motion</option>
                <option value="none">No motion</option>
              </select>
              <ChevronDown className="pointer-events-none absolute right-2 top-2.5 size-4 text-muted-foreground" />
            </div>
            <div className="relative hidden xl:block">
              <select
                aria-label="Motion speed"
                value={motionSpeed}
                onChange={(e) => setMotionSpeed(e.target.value as MotionSpeed)}
                className="h-9 max-w-full appearance-none rounded-md border border-input bg-card pl-3 pr-8 text-xs font-medium text-foreground outline-none focus-visible:ring-2 focus-visible:ring-ring"
              >
                <option value="slow">Slow</option>
                <option value="normal">Normal</option>
                <option value="fast">Fast</option>
              </select>
              <ChevronDown className="pointer-events-none absolute right-2 top-2.5 size-4 text-muted-foreground" />
            </div>
            <Button
              variant="ghost"
              size="icon"
              aria-label={dark ? "Switch to light mode" : "Switch to dark mode"}
              title={dark ? "Light mode" : "Dark mode"}
              onClick={() => setDark(!dark)}
            >
              {dark ? <Sun className="size-4" /> : <Moon className="size-4" />}
            </Button>
            <Button
              ref={exportButton}
              variant="outline"
              size="sm"
              className="hidden xl:inline-flex"
              aria-haspopup="dialog"
              onClick={open}
            >
              <Code2 className="size-4" /> Export CSS
            </Button>
            <Button
              variant="ghost"
              size="icon"
              className="xl:hidden"
              ref={menuButton}
              aria-expanded={menu}
              aria-controls={menu ? "mobile-navigation" : undefined}
              aria-label={menu ? "Close navigation" : "Open navigation"}
              onClick={() => setMenu(!menu)}
            >
              <Menu className="size-5" />
            </Button>
          </div>
        </div>
        {menu && (
          <div className="border-t border-border p-3 xl:hidden">
            <NavMenu id="mobile-navigation" aria-label="Mobile navigation" className="flex-wrap">
              {navigation}
              <Button
                variant="ghost"
                size="sm"
                aria-haspopup="dialog"
                onClick={() => {
                  menuButton.current?.focus();
                  setMenu(false);
                  open();
                }}
              >
                Export CSS <ArrowUpRight className="size-4" />
              </Button>
            </NavMenu>
            <div className="mt-3 grid grid-cols-2 gap-2 border-t border-border pt-3">
              <select
                aria-label="Motion level"
                value={motion}
                onChange={(e) => setMotion(e.target.value as MotionLevel)}
                className="h-9 rounded-md border border-border bg-card px-2 text-xs text-foreground"
              >
                <option value="subtle">Subtle motion</option>
                <option value="expressive">Expressive motion</option>
                <option value="none">No motion</option>
              </select>
              <select
                aria-label="Motion speed"
                value={motionSpeed}
                onChange={(e) => setMotionSpeed(e.target.value as MotionSpeed)}
                className="h-9 rounded-md border border-border bg-card px-2 text-xs text-foreground"
              >
                <option value="slow">Slow</option>
                <option value="normal">Normal</option>
                <option value="fast">Fast</option>
              </select>
            </div>
          </div>
        )}
        <p
          role="status"
          aria-atomic="true"
          className="absolute top-full right-3 mt-2 max-w-[calc(100%-1.5rem)] rounded-md border border-border bg-card px-4 py-3 text-sm text-card-foreground shadow-soft empty:sr-only"
        >
          {status}
        </p>
      </header>
      <main
        id="showcase-main"
        tabIndex={-1}
        className="mx-auto max-w-[1440px] px-3 pb-24 pt-12 sm:px-5 md:px-10 md:pt-16"
      >
        {children}
      </main>
      <ShowcaseFooter />
      {ExportDialog && (
        <ExportDialog
          palette={palette}
          dark={dark}
          onClose={close}
          restoreFocus={() => {
            (exportButton.current?.offsetWidth
              ? exportButton.current
              : menuButton.current
            )?.focus();
          }}
        />
      )}
    </div>
  );
}
export function PageHeading({
  eyebrow,
  title,
  description,
}: {
  eyebrow: string;
  title: string;
  description: string;
}) {
  return (
    <div className="mb-12 max-w-2xl">
      <p className="mb-4 text-xs font-semibold uppercase text-primary">{eyebrow}</p>
      <h1 className="font-display text-4xl font-semibold text-foreground md:text-5xl">{title}</h1>
      <p className="mt-4 text-base leading-relaxed text-muted-foreground">{description}</p>
    </div>
  );
}
