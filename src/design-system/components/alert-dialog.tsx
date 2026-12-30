import { forwardRef, useEffect, useId, useState, type ComponentPropsWithoutRef, type ComponentRef, type HTMLAttributes, type ReactNode } from 'react';
import * as AlertPrimitive from '@radix-ui/react-alert-dialog';
import { cn } from '../lib';
import { buttonStyles } from './button';
import { Input } from './input';

/** Use for confirming a sensitive or destructive action. Unlike Dialog it cannot be dismissed by clicking outside. */
export interface AlertDialogProps extends ComponentPropsWithoutRef<typeof AlertPrimitive.Root> {}
export function AlertDialog(props: AlertDialogProps) { return <AlertPrimitive.Root {...props} />; }

export interface AlertDialogTriggerProps extends ComponentPropsWithoutRef<typeof AlertPrimitive.Trigger> {}
export const AlertDialogTrigger = forwardRef<ComponentRef<typeof AlertPrimitive.Trigger>, AlertDialogTriggerProps>(function AlertDialogTrigger(props, ref) { return <AlertPrimitive.Trigger ref={ref} {...props} />; });

export interface AlertDialogContentProps extends ComponentPropsWithoutRef<typeof AlertPrimitive.Content> {}
export const AlertDialogContent = forwardRef<ComponentRef<typeof AlertPrimitive.Content>, AlertDialogContentProps>(function AlertDialogContent({ className, ...props }, ref) {
  return <AlertPrimitive.Portal><AlertPrimitive.Overlay className="motion-overlay fixed inset-0 z-50 bg-foreground/40" /><AlertPrimitive.Content ref={ref} className={cn('motion-dialog fixed left-1/2 top-1/2 z-50 grid w-[calc(100vw-2rem)] max-w-md gap-4 rounded-lg border border-border bg-card p-4 sm:p-6 text-card-foreground shadow-soft outline-none', className)} {...props} /></AlertPrimitive.Portal>;
});

export interface AlertDialogHeaderProps extends HTMLAttributes<HTMLDivElement> {}
export const AlertDialogHeader = forwardRef<HTMLDivElement, AlertDialogHeaderProps>(function AlertDialogHeader({ className, ...props }, ref) { return <div ref={ref} className={cn('flex flex-col gap-2 text-left', className)} {...props} />; });

export interface AlertDialogFooterProps extends HTMLAttributes<HTMLDivElement> {}
export const AlertDialogFooter = forwardRef<HTMLDivElement, AlertDialogFooterProps>(function AlertDialogFooter({ className, ...props }, ref) { return <div ref={ref} className={cn('flex flex-col-reverse gap-2 sm:flex-row sm:justify-end', className)} {...props} />; });

export interface AlertDialogTitleProps extends ComponentPropsWithoutRef<typeof AlertPrimitive.Title> {}
export const AlertDialogTitle = forwardRef<ComponentRef<typeof AlertPrimitive.Title>, AlertDialogTitleProps>(function AlertDialogTitle({ className, ...props }, ref) { return <AlertPrimitive.Title ref={ref} className={cn('font-display text-xl font-semibold text-foreground', className)} {...props} />; });

export interface AlertDialogDescriptionProps extends ComponentPropsWithoutRef<typeof AlertPrimitive.Description> {}
export const AlertDialogDescription = forwardRef<ComponentRef<typeof AlertPrimitive.Description>, AlertDialogDescriptionProps>(function AlertDialogDescription({ className, ...props }, ref) { return <AlertPrimitive.Description ref={ref} className={cn('text-sm leading-relaxed text-muted-foreground', className)} {...props} />; });

export interface AlertDialogActionProps extends ComponentPropsWithoutRef<typeof AlertPrimitive.Action> { variant?: 'primary' | 'destructive' }
export const AlertDialogAction = forwardRef<ComponentRef<typeof AlertPrimitive.Action>, AlertDialogActionProps>(function AlertDialogAction({ className, variant = 'destructive', ...props }, ref) { return <AlertPrimitive.Action ref={ref} className={cn(buttonStyles({ variant, size: 'touch' }), className)} {...props} />; });

export interface AlertDialogCancelProps extends ComponentPropsWithoutRef<typeof AlertPrimitive.Cancel> {}
export const AlertDialogCancel = forwardRef<ComponentRef<typeof AlertPrimitive.Cancel>, AlertDialogCancelProps>(function AlertDialogCancel({ className, ...props }, ref) { return <AlertPrimitive.Cancel ref={ref} className={cn(buttonStyles({ variant: 'outline', size: 'touch' }), className)} {...props} />; });

/** Ready-made destructive confirmation. Set `confirmWord` to require typing a word before the confirm button unlocks. */
export interface ConfirmDialogProps {
  trigger?: ReactNode;
  open?: boolean | undefined;
  onOpenChange?: (open: boolean) => void;
  title: ReactNode;
  description?: ReactNode;
  confirmLabel?: string;
  cancelLabel?: string;
  confirmWord?: string;
  confirmWordLabel?: (word: string) => ReactNode;
  variant?: 'primary' | 'destructive';
  onConfirm: () => void;
}
export function ConfirmDialog({ trigger, open, onOpenChange, title, description, confirmLabel = 'Confirm', cancelLabel = 'Cancel', confirmWord, confirmWordLabel = (w) => <>Type <strong className="font-semibold text-foreground">{w}</strong> to confirm</>, variant = 'destructive', onConfirm }: ConfirmDialogProps) {
  const [typed, setTyped] = useState('');
  // Radix does not emit onOpenChange when a controlled parent closes us.
  useEffect(() => {
    if (open === false) setTyped('');
  }, [open]);
  const id = useId();
  const locked = !!confirmWord && typed.trim() !== confirmWord;
  return <AlertDialog {...(open !== undefined ? { open } : {})} onOpenChange={(o) => { if (!o) setTyped(''); onOpenChange?.(o); }}>
    {trigger && <AlertDialogTrigger asChild>{trigger}</AlertDialogTrigger>}
    <AlertDialogContent>
      <AlertDialogHeader><AlertDialogTitle>{title}</AlertDialogTitle>{description && <AlertDialogDescription>{description}</AlertDialogDescription>}</AlertDialogHeader>
      {confirmWord && <div className="grid gap-2"><label htmlFor={id} className="text-sm text-muted-foreground">{confirmWordLabel(confirmWord)}</label><Input id={id} value={typed} onChange={(e) => setTyped(e.target.value)} autoComplete="off" spellCheck={false} /></div>}
      <AlertDialogFooter><AlertDialogCancel>{cancelLabel}</AlertDialogCancel><AlertDialogAction variant={variant} disabled={locked} onClick={(e) => { if (locked) { e.preventDefault(); return; } onConfirm(); }}>{confirmLabel}</AlertDialogAction></AlertDialogFooter>
    </AlertDialogContent>
  </AlertDialog>;
}
