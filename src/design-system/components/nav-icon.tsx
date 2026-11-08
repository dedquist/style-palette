import { forwardRef, type ButtonHTMLAttributes, type CSSProperties, type HTMLAttributes } from 'react';
import { Slot, Slottable } from '@radix-ui/react-slot';
import { cva } from 'class-variance-authority';
import { Bell, CircleHelp, House, LogIn, LogOut, MessageSquare, Monitor, Moon, Search, Settings, Sun, User, type LucideIcon } from 'lucide-react';
import { cn } from '../lib';

/** The standard icon set for top bars. Every icon shares one stroke width and is drawn on the same square grid. Example: <NavIcons.search />. */
export const NavIcons = { search: Search, screen: Monitor, message: MessageSquare, logIn: LogIn, logOut: LogOut, user: User, settings: Settings, notifications: Bell, home: House, help: CircleHelp, lightMode: Sun, darkMode: Moon } satisfies Record<string, LucideIcon>;
export type NavIconName = keyof typeof NavIcons;

export type NavBarSize = 'sm' | 'md' | 'lg';
const barSizes: Record<NavBarSize, CSSProperties> = {
  sm: { '--nav-bar-height': '3rem', '--nav-icon-box': '2.25rem', '--nav-icon-glyph': '1rem' } as CSSProperties,
  md: { '--nav-bar-height': '3.5rem', '--nav-icon-box': '2.75rem', '--nav-icon-glyph': '1.25rem' } as CSSProperties,
  lg: { '--nav-bar-height': '4rem', '--nav-icon-box': '3.25rem', '--nav-icon-glyph': '1.5rem' } as CSSProperties,
};

/** The top bar. One `size` scales the bar height and every NavIconButton inside it. Example: <NavBar size="sm"><NavMenu>…</NavMenu><NavIconGroup>…</NavIconGroup></NavBar>. Do not set heights on the icons yourself. On narrow screens the bar grows taller instead of clipping its contents. */
export interface NavBarProps extends HTMLAttributes<HTMLElement> { size?: NavBarSize }
export const NavBar = forwardRef<HTMLElement, NavBarProps>(function NavBar({ size = 'md', className, style, ...props }, ref) {
  return <header ref={ref} data-size={size} style={{ ...barSizes[size], ...style }} className={cn('flex min-h-[var(--nav-bar-height)] min-w-0 flex-wrap items-center gap-3 border-b border-border bg-background px-4', className)} {...props} />;
});

/** A row of icon buttons with even spacing. Example: <NavIconGroup aria-label="Tools">…</NavIconGroup>. The row wraps onto new lines when it does not fit, so it never sticks out of its container. */
export interface NavIconGroupProps extends HTMLAttributes<HTMLDivElement> {}
export const NavIconGroup = forwardRef<HTMLDivElement, NavIconGroupProps>(function NavIconGroup({ className, ...props }, ref) {
  return <div ref={ref} className={cn('flex min-w-0 flex-wrap items-center gap-1', className)} {...props} />;
});

const iconStyles = cva('motion-press relative transition-[border-color,background-color,color,transform] inline-flex aspect-square size-[var(--nav-icon-box,2.75rem)] shrink-0 select-none items-center justify-center rounded-md border-2 border-transparent outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background disabled:pointer-events-none disabled:opacity-40 [&_svg]:size-[var(--nav-icon-glyph,1.25rem)] [&_svg]:shrink-0 [&_svg]:stroke-[1.75]', {
  variants: { active: { true: 'border-primary bg-secondary text-foreground', false: 'text-muted-foreground hover:border-accent hover:bg-muted hover:text-foreground' } },
  defaultVariants: { active: false },
});
const ownSizes: Record<NavBarSize, CSSProperties> = { sm: barSizes.sm, md: barSizes.md, lg: barSizes.lg };

/** A square icon-only control for the top bar. Always the same square size; the icon is centered. `label` gives it an accessible name and a hover title. Example: <NavIconButton label="Search" icon="search" />. With a link: <NavIconButton label="Settings" icon="settings" asChild><Link to="/settings" /></NavIconButton>. Do not put text inside; use NavItem for text links. */
export interface NavIconButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> { label: string; icon?: NavIconName; active?: boolean; size?: NavBarSize; badge?: boolean; asChild?: boolean }
export const NavIconButton = forwardRef<HTMLButtonElement, NavIconButtonProps>(function NavIconButton({ label, icon, active, size, badge, asChild, className, style, children, type, ...props }, ref) {
  const Icon = icon ? NavIcons[icon] : null;
  const dot = badge ? <span data-nav-badge="true" aria-hidden="true" className="absolute right-[22%] top-[22%] size-2 rounded-full bg-destructive ring-2 ring-background" /> : null;
  const content = <>{Icon ? <Icon aria-hidden="true" /> : null}{children}{dot}</>;
  const shared = { 'aria-label': label, title: label, 'aria-current': active ? ('page' as const) : undefined, 'data-active': active ? '' : undefined, className: cn(iconStyles({ active }), className), style: { ...(size ? ownSizes[size] : {}), ...style } };
  if (asChild) return <Slot ref={ref} {...shared} {...props}>{Icon ? <Icon aria-hidden="true" /> : null}<Slottable>{children}</Slottable>{dot}</Slot>;
  return <button ref={ref} type={type ?? 'button'} {...shared} {...props}>{content}</button>;
});
