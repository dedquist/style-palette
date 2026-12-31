import { forwardRef, useEffect, useRef, type ComponentPropsWithoutRef, type ComponentRef, type HTMLAttributes } from 'react';
import { Command as CommandPrimitive } from 'cmdk';
import * as DialogPrimitive from '@radix-ui/react-dialog';
import { Search } from 'lucide-react';
import { CommandSearchInput } from "./command-search-input";
import { cn } from '../lib';

/** Keyboard-driven searchable command list. Results change instantly with no animation (high-frequency surface). */
export interface CommandProps extends ComponentPropsWithoutRef<typeof CommandPrimitive> {}
export const Command = forwardRef<ComponentRef<typeof CommandPrimitive>, CommandProps>(function Command({ className, ...props }, ref) {
  return <CommandPrimitive ref={ref} className={cn('flex h-full w-full flex-col overflow-hidden rounded-lg bg-card text-card-foreground', className)} {...props} />;
});

export interface CommandInputProps extends ComponentPropsWithoutRef<typeof CommandPrimitive.Input> {}
export const CommandInput = forwardRef<
  ComponentRef<typeof CommandPrimitive.Input>,
  CommandInputProps
>(function CommandInput({ className, ...props }, ref) {
  return (
    <div className="flex items-center gap-2 border-b border-border px-3">
      <Search className="size-4 shrink-0 text-muted-foreground" aria-hidden="true" />
      <CommandSearchInput
        ref={ref}
        className={cn(
          "flex h-12 w-full bg-transparent text-base outline-none placeholder:text-muted-foreground md:text-sm",
          className,
        )}
        {...props}
      />
    </div>
  );
});

export interface CommandListProps extends ComponentPropsWithoutRef<typeof CommandPrimitive.List> {}
export const CommandList = forwardRef<ComponentRef<typeof CommandPrimitive.List>, CommandListProps>(function CommandList({ className, ...props }, ref) {
  return <CommandPrimitive.List ref={ref} className={cn('max-h-80 overflow-y-auto overflow-x-hidden p-1', className)} {...props} />;
});

export interface CommandEmptyProps extends ComponentPropsWithoutRef<typeof CommandPrimitive.Empty> {}
export const CommandEmpty = forwardRef<ComponentRef<typeof CommandPrimitive.Empty>, CommandEmptyProps>(function CommandEmpty({ className, children = 'No results.', ...props }, ref) {
  return <CommandPrimitive.Empty ref={ref} className={cn('py-6 text-center text-sm text-muted-foreground', className)} {...props}>{children}</CommandPrimitive.Empty>;
});

export interface CommandGroupProps extends ComponentPropsWithoutRef<typeof CommandPrimitive.Group> {}
export const CommandGroup = forwardRef<ComponentRef<typeof CommandPrimitive.Group>, CommandGroupProps>(function CommandGroup({ className, ...props }, ref) {
  return <CommandPrimitive.Group ref={ref} className={cn('p-1 [&_[cmdk-group-heading]]:px-2 [&_[cmdk-group-heading]]:py-1.5 [&_[cmdk-group-heading]]:text-xs [&_[cmdk-group-heading]]:font-semibold [&_[cmdk-group-heading]]:text-muted-foreground', className)} {...props} />;
});

export interface CommandItemProps extends ComponentPropsWithoutRef<typeof CommandPrimitive.Item> {}
export const CommandItem = forwardRef<ComponentRef<typeof CommandPrimitive.Item>, CommandItemProps>(function CommandItem({ className, ...props }, ref) {
  return <CommandPrimitive.Item ref={ref} className={cn('relative flex min-h-10 min-w-0 cursor-default select-none items-center gap-2 break-words rounded-sm px-2.5 py-2 text-sm outline-none data-[selected=true]:bg-accent data-[selected=true]:text-accent-foreground data-[disabled=true]:pointer-events-none data-[disabled=true]:opacity-40 [&_svg]:size-4 [&_svg]:shrink-0', className)} {...props} />;
});

export interface CommandSeparatorProps extends ComponentPropsWithoutRef<typeof CommandPrimitive.Separator> {}
export const CommandSeparator = forwardRef<ComponentRef<typeof CommandPrimitive.Separator>, CommandSeparatorProps>(function CommandSeparator({ className, ...props }, ref) {
  return <CommandPrimitive.Separator ref={ref} className={cn('-mx-1 my-1 h-px bg-border', className)} {...props} />;
});

export interface CommandShortcutProps extends HTMLAttributes<HTMLElement> {}
export function CommandShortcut({ className, ...props }: CommandShortcutProps) {
  return <kbd className={cn('ml-auto font-sans text-xs tracking-wide text-muted-foreground', className)} {...props} />;
}

function activeControl() {
  const current = document.activeElement;
  return current instanceof HTMLElement ? current : null;
}

/** Command palette in a dialog. Opens with Ctrl+K / Cmd+K when `shortcut` is true (default). */
export interface CommandDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  title?: string;
  shortcut?: boolean;
  children: React.ReactNode;
  className?: string;
}
export function CommandDialog({ open, onOpenChange, title = 'Search commands', shortcut = true, children, className }: CommandDialogProps) {
  const returnFocus = useRef<HTMLElement | null>(null);
  useEffect(() => {
    if (!shortcut) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key.toLowerCase() !== 'k' || !(e.metaKey || e.ctrlKey)) return;
      e.preventDefault();
      // cmdk can move focus from another command input before Radix mounts.
      if (!open) returnFocus.current = activeControl();
      onOpenChange(!open);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, onOpenChange, shortcut]);
  return (
    <DialogPrimitive.Root open={open} onOpenChange={onOpenChange}>
      <DialogPrimitive.Portal>
        <DialogPrimitive.Overlay className="fixed inset-0 z-50 bg-foreground/40" />
        <DialogPrimitive.Content
          aria-describedby={undefined}
          onOpenAutoFocus={() => {
            returnFocus.current = activeControl();
          }}
          onCloseAutoFocus={(event) => {
            event.preventDefault();
            const target = returnFocus.current;
            returnFocus.current = null;
            // A command may already have moved focus to a new view or dialog.
            if (document.activeElement === document.body && target?.isConnected)
              target.focus({ preventScroll: true });
          }}
          className={cn(
            "fixed left-1/2 top-[15vh] z-50 w-[calc(100vw-2rem)] max-w-lg -translate-x-1/2 overflow-hidden rounded-lg border border-border bg-card shadow-soft outline-none",
            className,
          )}
        >
          <DialogPrimitive.Title className="sr-only">{title}</DialogPrimitive.Title>
          <Command label={title}>{children}</Command>
        </DialogPrimitive.Content>
      </DialogPrimitive.Portal>
    </DialogPrimitive.Root>
  );
}
