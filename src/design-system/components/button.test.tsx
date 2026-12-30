import { createRef } from 'react';
import userEvent from '@testing-library/user-event';
import { fireEvent, render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import { Button } from './button';
import { ButtonLink } from './button-link';

describe('asChild', () => {
  it('Button renders the child with button styles and forwards ref', () => {
    const ref = createRef<HTMLButtonElement>();
    render(<Button asChild ref={ref} variant="outline"><a href="/x">Go</a></Button>);
    const link = screen.getByRole('link', { name: 'Go' });
    expect(link).toHaveClass('border-border');
    expect(ref.current).toBe(link);
  });
  it('Button asChild marks a loading child as disabled', () => {
    render(<Button asChild loading><a href="/x">Go</a></Button>);
    const link = screen.getByRole('link', { name: 'Go' });
    expect(link).toHaveAttribute('aria-disabled', 'true');
    expect(link).not.toHaveAttribute('disabled');
  });
  it.each(['disabled', 'loading'] as const)('blocks activation of a focused link while %s without trapping Tab', async (state) => {
    const user = userEvent.setup();
    const parent = vi.fn();
    const child = vi.fn();
    const view = (inactive: boolean) => <>
      <Button asChild {...{ [state]: inactive }} onClick={parent}>
        <a href="#next" tabIndex={0} onClick={child}>Go</a>
      </Button>
      <button>Next</button>
    </>;
    const { rerender } = render(view(false));
    const link = screen.getByRole('link');
    link.focus();
    rerender(view(true));
    expect(link).toHaveFocus();
    await user.keyboard('{Enter}');
    expect(child).not.toHaveBeenCalled();
    expect(parent).not.toHaveBeenCalled();
    expect(fireEvent.click(link)).toBe(false);
    expect(fireEvent.keyDown(link, { key: ' ' })).toBe(false);
    expect(child).not.toHaveBeenCalled();
    expect(parent).not.toHaveBeenCalled();
    expect(link.tabIndex).toBe(-1);
    await user.tab();
    expect(screen.getByRole('button')).toHaveFocus();
    rerender(view(false));
    await user.tab({ shift: true });
    expect(link).toHaveFocus();
    await user.keyboard('{Enter}');
    expect(child).toHaveBeenCalledTimes(1);
    expect(parent).toHaveBeenCalledTimes(1);
  });
  it('suppresses capture handlers on both the slot and its inactive child', () => {
    const activate = vi.fn();
    render(
      <Button asChild disabled onClickCapture={activate} onKeyDownCapture={activate}>
        <a href="#next" onClickCapture={activate} onKeyDownCapture={activate}>Go</a>
      </Button>,
    );
    const link = screen.getByRole('link');
    expect(fireEvent.keyDown(link, { key: 'Enter' })).toBe(false);
    expect(fireEvent.click(link)).toBe(false);
    expect(activate).not.toHaveBeenCalled();
    expect(fireEvent.keyDown(link, { key: 'Tab' })).toBe(true);
  });
  it('ButtonLink renders the child with button styles', () => {
    render(<ButtonLink asChild variant="secondary"><a href="/y">Next</a></ButtonLink>);
    expect(screen.getByRole('link', { name: 'Next' })).toHaveClass('bg-secondary');
  });
});
