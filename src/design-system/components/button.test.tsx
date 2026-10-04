import { createRef } from 'react';
import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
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
  it('ButtonLink renders the child with button styles', () => {
    render(<ButtonLink asChild variant="secondary"><a href="/y">Next</a></ButtonLink>);
    expect(screen.getByRole('link', { name: 'Next' })).toHaveClass('bg-secondary');
  });
});
