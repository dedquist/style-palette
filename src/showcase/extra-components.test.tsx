import { render, screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { expect, it } from 'vitest';
import { ExtraComponents } from './extra-components';

it('returns to the inline command input when the palette takes focus before Radix autofocus', async () => {
  const user = userEvent.setup();
  render(<ExtraComponents />);
  const inline = screen.getByRole('combobox');
  inline.focus();
  await user.keyboard('{Control>}k{/Control}');
  const dialog = await screen.findByRole('dialog');
  expect(within(dialog).getByRole('combobox')).toHaveFocus();
  await user.keyboard('{Escape}');
  await waitFor(() => expect(inline).toHaveFocus());
});
