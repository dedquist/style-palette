import { forwardRef, type ButtonHTMLAttributes, type CSSProperties, type HTMLAttributes } from 'react';
import { Slot, Slottable } from '@radix-ui/react-slot';
import { cva } from 'class-variance-authority';
import { Bell, CircleHelp, House, LogIn, LogOut, Menu, MessageSquare, Monitor, Moon, Search, Settings, Sun, User, type LucideIcon } from 'lucide-react';
import { cn } from '../lib';

/** The standard icon set for top bars. Every icon shares one stroke width and is drawn on the same square grid. Example: <NavIcons.search />. */
export const NavIcons = { search: Search, screen: Monitor, message: MessageSquare, logIn: LogIn, logOut: LogOut, user: User, settings: Settings, notifications: Bell, home: House, help: CircleHelp, lightMode: Sun, darkMode: Moon, menu: Menu } satisfies Record<string, LucideIcon>;
export type NavIconName = keyof typeof NavIcons;

export type NavBarSize = 'sm' | 'md' | 'lg';
const barSizes: Record<NavBarSize, CSSProperties> = {
  sm: { '--nav-bar-height': '3rem', '--nav-icon-box': '2.25rem', '--nav-icon-glyph': '1rem' } as CSSProperties,
  md: { '--nav-bar-height': '3.5rem', '--nav-icon-box': '2.75rem', '--nav-icon-glyph': '1.25rem' } as CSSProperties,
  lg: { '--nav-bar-height': '4rem', '--nav-icon-box': '3.25rem', '--nav-icon-glyph': '1.5rem' } as CSSProperties,
};

/** The top bar. One `size` scales the bar height and every NavIconButton inside it. Example: <NavBar size="sm"><NavMenu>…</NavMenu><NavIconGroup>…</NavIconGroup></NavBar>. Do not set heights on the icons yourself. On narrow screens the bar grows taller instead of clipping its contents. */
export interface NavBarProps extends HTMLAttributes<HTMLElement> { size?: NavBarSize; as?: 'header' | 'section' }
export const NavBar = forwardRef<HTMLElement, NavBarProps>(function NavBar({ as: Element = 'header', size = 'md', className, style, ...props }, ref) {
  return <Element ref={ref} data-size={size} style={{ ...barSizes[size], ...style }} className={cn('flex min-h-[var(--nav-bar-height)] min-w-0 flex-wrap items-center gap-3 border-b border-border bg-background px-4', className)} {...props} />;
});

/** A row of icon buttons with even spacing. Example: <NavIconGroup aria-label="Tools">…</NavIconGroup>. The row wraps onto new lines when it does not fit, so it never sticks out of its container. */
export interface NavIconGroupProps extends HTMLAttributes<HTMLDivElement> {}
export const NavIconGroup = forwardRef<HTMLDivElement, NavIconGroupProps>(function NavIconGroup({ className, ...props }, ref) {
  return <div ref={ref} className={cn('flex min-w-0 flex-wrap items-center gap-1', className)} {...props} />;
});

const iconStyles = cva('motion-press relative transition-[border-color,background-color,color,transform] inline-flex aspect-square size-[var(--nav-icon-box,2.75rem)] shrink-0 select-none items-center justify-center border-2 border-transparent outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background disabled:pointer-events-none disabled:opacity-40 [&_svg]:size-[var(--nav-icon-glyph,1.25rem)] [&_svg]:shrink-0 [&_svg]:stroke-[1.75]', {
  variants: { shape: { square: 'rounded-md', circle: 'rounded-full' }, active: { true: 'border-primary bg-secondary text-foreground', false: 'text-muted-foreground hover:border-accent hover:bg-muted hover:text-foreground' } },
  defaultVariants: { active: false, shape: 'square' },
});
const ownSizes: Record<NavBarSize, CSSProperties> = { sm: barSizes.sm, md: barSizes.md, lg: barSizes.lg };

export type NavIconShape = 'square' | 'circle';
export type NavIconRing = boolean | 'pro' | 'accent';
/** Two-part Pro ring: one half in the shared amber accent, the other in the active theme color. The mask keeps the center fully transparent. */
const proRingStyle: CSSProperties = { background: 'linear-gradient(135deg, var(--palette-amber) 0 50%, var(--primary) 50% 100%)', WebkitMask: 'linear-gradient(#000 0 0) content-box, linear-gradient(#000 0 0)', WebkitMaskComposite: 'xor', mask: 'linear-gradient(#000 0 0) content-box exclude, linear-gradient(#000 0 0)' };
const ringStyles: Record<'pro' | 'accent', string> = { pro: 'border-pro', accent: 'border-primary' };

/** A square icon-only control for the top bar. Always the same square size; the icon is centered. `label` gives it an accessible name and a hover title. Example: <NavIconButton label="Search" icon="search" />. Account: <NavIconButton label="Account" shape="circle" avatarUrl={url} initials="AL" icon="user" ring="pro" />. `ring` draws a thin outline inside the fixed footprint and never changes the button size or click area. With a link: <NavIconButton label="Settings" icon="settings" asChild><Link to="/settings" /></NavIconButton>. Do not put text inside; use NavItem for text links. */
export interface NavIconButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> { label: string; icon?: NavIconName; active?: boolean; size?: NavBarSize; badge?: boolean; asChild?: boolean; shape?: NavIconShape; avatarUrl?: string; initials?: string; ring?: NavIconRing }
export const NavIconButton = forwardRef<HTMLButtonElement, NavIconButtonProps>(function NavIconButton({ label, icon, active, size, badge, asChild, shape = 'square', avatarUrl, initials, ring, className, style, children, type, ...props }, ref) {
  const Icon = icon ? NavIcons[icon] : null;
  const round = shape === 'circle' ? 'rounded-full' : 'rounded-sm';
  const inner = avatarUrl
    ? <img data-nav-avatar="true" src={avatarUrl} alt="" width={32} height={32} loading="lazy" className={cn('size-[72%] object-cover', round)} />
    : initials
      ? <span data-nav-initials="true" aria-hidden="true" className={cn('inline-flex size-[72%] items-center justify-center bg-secondary text-[0.7em] font-semibold text-secondary-foreground', round)}>{initials.slice(0, 2).toUpperCase()}</span>
      : Icon ? <Icon aria-hidden="true" /> : null;
  const ringKind = ring === true ? 'accent' : ring || null;
  const ringEl = ringKind === 'pro'
    ? <span data-nav-ring="pro" aria-hidden="true" className={cn('pointer-events-none absolute inset-[6%] p-[2px]', round)} style={proRingStyle} />
    : ringKind ? <span data-nav-ring={ringKind} aria-hidden="true" className={cn('pointer-events-none absolute inset-[6%] border-2', round, ringStyles[ringKind])} /> : null;
  const dot = badge ? <span data-nav-badge="true" aria-hidden="true" className="absolute right-[22%] top-[22%] size-2 rounded-full bg-destructive ring-2 ring-background" /> : null;
  const shared = { 'aria-label': label, title: label, 'aria-current': active ? ('page' as const) : undefined, 'data-active': active ? '' : undefined, 'data-shape': shape, className: cn(iconStyles({ active, shape }), className), style: { ...(size ? ownSizes[size] : {}), ...style } };
  if (asChild) return <Slot ref={ref} {...shared} {...props}>{inner}<Slottable>{children}</Slottable>{ringEl}{dot}</Slot>;
  return <button ref={ref} type={type ?? 'button'} {...shared} {...props}>{inner}{children}{ringEl}{dot}</button>;
});
