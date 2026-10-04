import { forwardRef, type AnchorHTMLAttributes } from 'react';
import { Slot } from '@radix-ui/react-slot';
import type { VariantProps } from 'class-variance-authority';
import { cn } from '../lib';
import { buttonStyles } from './button';

/** Use for navigation that should carry the same emphasis as an action button. Example: <ButtonLink href="/projects" variant="outline">All projects</ButtonLink>. For in-app routes pass `asChild` with the project's router Link to avoid a full page reload. Do not use for submitting a form or an action without a destination. */
export interface ButtonLinkProps extends AnchorHTMLAttributes<HTMLAnchorElement>, VariantProps<typeof buttonStyles> {
  /** Render the single child element (e.g. a router Link) instead of an <a>, merging styles and props onto it. */
  asChild?: boolean;
}

export const ButtonLink = forwardRef<HTMLAnchorElement, ButtonLinkProps>(function ButtonLink({ className, variant, size, asChild = false, ...props }, ref) {
  const Comp = asChild ? Slot : 'a';
  return <Comp ref={ref} className={cn(buttonStyles({ variant, size }), className)} {...props} />;
});
