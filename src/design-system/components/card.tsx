import { forwardRef, type HTMLAttributes } from 'react';
import { cva, type VariantProps } from 'class-variance-authority';
import { cn } from '../lib';

export const cardStyles = cva('rounded-lg border border-border bg-card text-card-foreground', { variants: { variant: { default: 'shadow-soft', flat: '', accent: 'border-primary/35 shadow-soft', interactive: 'motion-content shadow-soft hover:-translate-y-0.5 hover:border-primary/35 hover:shadow-soft' }, size: { sm: 'p-3 sm:p-4', md: 'p-4 sm:p-5', lg: 'p-5 sm:p-7' } }, defaultVariants: { variant: 'default', size: 'md' } });

/** Use for a framed surface that groups related information. Example: <Card size="md">Project summary</Card>. Do not nest cards inside cards; use spacing or sections instead. */
export interface CardProps extends HTMLAttributes<HTMLDivElement>, VariantProps<typeof cardStyles> {}
export const Card = forwardRef<HTMLDivElement, CardProps>(function Card({ className, variant, size, ...props }, ref) { return <div ref={ref} className={cn(cardStyles({ variant, size }), className)} {...props} />; });
