import { useState } from 'react';
import { Monitor, Moon, Sun, FileText, Settings, Trash2 } from 'lucide-react';
import { Button } from '../design-system/components/button';
import { DropdownMenu, DropdownMenuContent, DropdownMenuLabel, DropdownMenuRadioGroup, DropdownMenuRadioItem, DropdownMenuTrigger } from '../design-system/components/dropdown-menu';
import { ConfirmDialog } from '../design-system/components/alert-dialog';
import { Command, CommandDialog, CommandEmpty, CommandGroup, CommandInput, CommandItem, CommandList, CommandSeparator, CommandShortcut } from '../design-system/components/command';

function Box({ id, name, description, children }: { id: string; name: string; description: string; children: React.ReactNode }) {
  return <section id={id} data-component-example="" tabIndex={-1} className="border-t border-border py-10"><h2 className="font-display text-2xl font-semibold">{name}</h2><p className="mt-2 max-w-2xl text-sm text-muted-foreground">{description}</p><div className="mt-6 flex min-w-0 flex-wrap items-start gap-3">{children}</div></section>;
}

function Items({ onPick }: { onPick: (v: string) => void }) {
  return <><CommandInput placeholder="Search…" /><CommandList><CommandEmpty /><CommandGroup heading="Pages"><CommandItem onSelect={() => onPick('Documents')}><FileText />Documents</CommandItem><CommandItem onSelect={() => onPick('Settings')}><Settings />Settings<CommandShortcut>⌘,</CommandShortcut></CommandItem></CommandGroup><CommandSeparator /><CommandGroup heading="Theme"><CommandItem onSelect={() => onPick('Light')}><Sun />Light mode</CommandItem><CommandItem onSelect={() => onPick('Dark')}><Moon />Dark mode</CommandItem></CommandGroup></CommandList></>;
}

function InlineCommands({ onPick }: { onPick: (v: string) => void }) {
  // cmdk scrolls the highlighted row into view on mount. Leave this demo idle
  // until someone uses it, so hydration cannot pull another example offscreen.
  const [highlight, setHighlight] = useState<string>();
  return (
    <Command
      label="Quick search"
      value={highlight ?? "__idle__"}
      onValueChange={setHighlight}
      onFocus={() => setHighlight((current) => current ?? "Documents")}
      onKeyDown={(event) => {
        // The dialog owns Ctrl+K here. Do not also move the inline selection up.
        if (event.ctrlKey && event.key.toLowerCase() === "k") event.preventDefault();
      }}
    >
      <Items onPick={onPick} />
    </Command>
  );
}

export function ExtraComponents() {
  const [mode, setMode] = useState('system');
  const [open, setOpen] = useState(false);
  const [picked, setPicked] = useState('');
  const [done, setDone] = useState('');
  const Icon = mode === 'light' ? Sun : mode === 'dark' ? Moon : Monitor;
  return <>
    <Box id="radio-menu" name="Radio menu" description="A dot marks the selected menu option.">
      <DropdownMenu><DropdownMenuTrigger asChild><Button variant="outline" size="touch"><Icon className="size-4" />Theme</Button></DropdownMenuTrigger><DropdownMenuContent><DropdownMenuLabel>Appearance</DropdownMenuLabel><DropdownMenuRadioGroup value={mode} onValueChange={setMode}><DropdownMenuRadioItem value="light">Light</DropdownMenuRadioItem><DropdownMenuRadioItem value="dark">Dark</DropdownMenuRadioItem><DropdownMenuRadioItem value="system">Follow system</DropdownMenuRadioItem></DropdownMenuRadioGroup></DropdownMenuContent></DropdownMenu>
    </Box>
    <Box id="command" name="Command" description="Keyboard-driven quick search. Press Ctrl+K / Cmd+K. Results update instantly, without animation.">
      <Button variant="outline" size="touch" onClick={(event) => { event.currentTarget.focus({ preventScroll: true }); setOpen(true); }}>Open quick search <kbd className="text-xs text-muted-foreground">Ctrl K</kbd></Button>
      {picked && <p role="status" className="self-center text-sm text-muted-foreground">Picked: {picked}</p>}
      <CommandDialog open={open} onOpenChange={setOpen}><Items onPick={(v) => { setPicked(v); setOpen(false); }} /></CommandDialog>
        <div className="w-full max-w-md rounded-lg border border-border">
          <InlineCommands onPick={setPicked} />
        </div>
    </Box>
    <Box id="alert-dialog" name="Alert dialog" description="Confirm sensitive actions. Can require typing a word before the destructive button unlocks.">
      <ConfirmDialog trigger={<Button variant="outline" size="touch">Reset settings</Button>} title="Reset all settings?" description="Your preferences return to their defaults." confirmLabel="Reset" onConfirm={() => setDone('Settings reset')} />
      <ConfirmDialog trigger={<Button variant="destructive" size="touch"><Trash2 className="size-4" />Delete account</Button>} title="Delete your account?" description="This permanently removes your account and data." confirmLabel="Delete account" confirmWord="DELETE" onConfirm={() => setDone('Account deleted (demo)')} />
      {done && <p role="status" className="self-center text-sm text-muted-foreground">{done}</p>}
    </Box>
    <Box id="touch-size" name="Touch size" description="The touch button is at least 44 px tall. The icon button is 44 × 44 px.">
      <Button size="touch">Save</Button><Button size="icon-touch" variant="outline" aria-label="Settings"><Settings className="size-4" /></Button>
    </Box>
  </>;
}
