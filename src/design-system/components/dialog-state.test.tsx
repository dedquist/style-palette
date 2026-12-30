import { useState } from 'react';
import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import { ConfirmDialog } from './alert-dialog';
import { CommandDialog, CommandInput, CommandList } from './command';

function QuickSearch() {
  const [open, setOpen] = useState(false);
  return <>
    <input aria-label="Document" />
    <button onClick={() => setOpen(true)}>Search</button>
    <CommandDialog open={open} onOpenChange={setOpen}>
      <CommandInput />
      <CommandList />
    </CommandDialog>
  </>;
}

describe('CommandDialog', () => {
  it.each(['button', 'Control', 'Meta'])('restores focus after opening with %s and pressing Escape', async (method) => {
    const user = userEvent.setup();
    render(<QuickSearch />);
    const launcher = method === 'button' ? screen.getByRole('button') : screen.getByLabelText('Document');
    launcher.focus();
    await user.keyboard(method === 'button' ? '{Enter}' : '{' + method + '>}k{/' + method + '}');
    expect(await screen.findByRole('combobox')).toHaveFocus();
    await user.keyboard('{Escape}');
    await waitFor(() => expect(launcher).toHaveFocus());
  });
});

describe('ConfirmDialog', () => {
  it('requires fresh confirmation when the parent closes and reopens the dialog', async () => {
    const user = userEvent.setup();
    const onConfirm = vi.fn();
    const view = (open: boolean) => <ConfirmDialog open={open} title="Reset settings?"
      description="Clears preferences." confirmWord="RESET" onConfirm={onConfirm} />;
    const { rerender } = render(view(true));
    await user.type(screen.getByRole('textbox'), 'RESET');
    expect(screen.getByRole('button', { name: 'Confirm' })).toBeEnabled();
    rerender(view(true));
    expect(screen.getByRole('textbox')).toHaveValue('RESET');
    rerender(view(false));
    expect(screen.queryByRole('alertdialog')).not.toBeInTheDocument();
    rerender(view(true));
    expect(screen.getByRole('textbox')).toHaveValue('');
    const confirm = screen.getByRole('button', { name: 'Confirm' });
    expect(confirm).toBeDisabled();
    await user.click(confirm);
    expect(onConfirm).not.toHaveBeenCalled();
    await user.type(screen.getByRole('textbox'), 'RESET');
    await user.click(confirm);
    expect(onConfirm).toHaveBeenCalledTimes(1);
  });
});
