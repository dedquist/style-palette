import { cloneElement, forwardRef, isValidElement, type ButtonHTMLAttributes, type HTMLAttributes, type KeyboardEvent, type SyntheticEvent } from 'react';
import { Slot } from '@radix-ui/react-slot';
import { cva, type VariantProps } from 'class-variance-authority';
import { cn } from '../lib';

export const buttonStyles = cva('motion-press inline-flex shrink-0 select-none items-center justify-center gap-2 rounded-md font-medium focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background disabled:pointer-events-none disabled:opacity-40 aria-disabled:pointer-events-none aria-disabled:opacity-40', {
  variants: { variant: { primary: 'bg-primary text-primary-foreground hover:shadow-md', secondary: 'bg-secondary text-secondary-foreground hover:bg-secondary/75', outline: 'border border-border bg-card text-foreground hover:bg-muted', ghost: 'text-foreground hover:bg-muted', destructive: 'bg-destructive text-destructive-foreground hover:shadow-md' }, size: { sm: 'h-8 px-3 text-xs', md: 'h-10 px-4 text-sm', lg: 'h-12 px-6 text-base', icon: 'size-10', touch: 'min-h-11 px-5 text-sm', 'icon-touch': 'size-11' } }, defaultVariants: { variant: 'primary', size: 'md' }
});

/** Use for an immediate action in the current view. Example: <Button variant="primary">Save changes</Button>. Pass `asChild` to render a single child (e.g. the project's router Link) with button styling. */
export interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement>, VariantProps<typeof buttonStyles> {
  /** Render the single child element instead of a <button>, merging styles and props onto it. */
  asChild?: boolean;
  loading?: boolean;
}
function blockActivation(event: SyntheticEvent) {
  event.preventDefault();
  event.stopPropagation();
}

function blockActivationKey(event: KeyboardEvent) {
  if (event.key === 'Enter' || event.key === ' ') blockActivation(event);
}

export const Button = forwardRef<HTMLButtonElement, ButtonProps>(function Button({ className, variant, size, asChild = false, loading, disabled, children, ...props }, ref) {
  const classes = cn(buttonStyles({ variant, size }), className);
  if (asChild) {
    const inactive = disabled || loading;
    if (inactive && isValidElement<HTMLAttributes<HTMLElement>>(children)) {
      // Slot gives child props precedence and composes child handlers first.
      // Guard at capture time, including a link that already has focus.
      const child = cloneElement(children, {
        'aria-busy': loading || undefined,
        'aria-disabled': true,
        tabIndex: -1,
        onClickCapture: blockActivation,
        onAuxClickCapture: blockActivation,
        onKeyDownCapture: blockActivationKey,
        onKeyUpCapture: blockActivationKey,
      });
      return <Slot ref={ref} className={classes} {...props} onClickCapture={undefined}
        onAuxClickCapture={undefined} onKeyDownCapture={undefined} onKeyUpCapture={undefined}>{child}</Slot>;
    }
    return <Slot ref={ref} className={classes} {...props}>{children}</Slot>;
  }
  return <button ref={ref} className={classes} disabled={disabled || loading} aria-busy={loading || undefined} {...props}>{loading && <span className="motion-spin size-3.5 rounded-full border-2 border-current border-t-transparent" aria-hidden="true" />}{children}</button>;
});
