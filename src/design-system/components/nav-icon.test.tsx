import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { NavBar, NavIconButton } from './nav-icon';

describe('NavIconButton notification variants', () => {
  it('shows no dot when badge is left out', () => {
    const { container } = render(<NavIconButton label="Notifications" icon="notifications" />);
    expect(container.querySelector('[data-nav-badge]')).toBeNull();
    expect(screen.getByRole('button', { name: 'Notifications' })).toBeInTheDocument();
  });

  it('shows the dot when badge is set, without changing the accessible name', () => {
    const { container } = render(<NavIconButton label="Notifications" icon="notifications" badge />);
    const dot = container.querySelector('[data-nav-badge]');
    expect(dot).not.toBeNull();
    expect(dot?.getAttribute('aria-hidden')).toBe('true');
    expect(screen.getByRole('button', { name: 'Notifications' })).toBeInTheDocument();
  });

  it('keeps the dot when the button wraps a link', () => {
    const { container } = render(
      <NavIconButton label="Notifications" icon="notifications" badge asChild>
        <a href="/inbox">Inbox</a>
      </NavIconButton>,
    );
    expect(container.querySelector('[data-nav-badge]')).not.toBeNull();
    expect(screen.getByRole('link', { name: 'Notifications' })).toBeInTheDocument();
  });

  it('scales the icon box with the bar size', () => {
    const boxFor = (size: 'sm' | 'md' | 'lg') => {
      const { container } = render(
        <NavBar size={size}>
          <NavIconButton label="Notifications" icon="notifications" />
        </NavBar>,
      );
      return (container.querySelector('header') as HTMLElement).style.getPropertyValue('--nav-icon-box');
    };
    expect(boxFor('sm')).toBe('2.25rem');
    expect(boxFor('md')).toBe('2.75rem');
    expect(boxFor('lg')).toBe('3.25rem');
  });

  it('renders photo, initials and Pro ring without changing the name', () => {
    const { container } = render(<><NavIconButton label="A" shape="circle" avatarUrl="/a.png" ring="pro" /><NavIconButton label="B" initials="anna" /></>);
    expect(container.querySelector('[data-nav-avatar]')).not.toBeNull();
    expect(container.querySelector('[data-nav-ring="pro"]')?.className).toContain('pointer-events-none');
    expect(container.querySelector('[data-nav-initials]')?.textContent).toBe('AN');
    expect(screen.getByRole('button', { name: 'A' }).className).toContain('rounded-full');
  });
});
