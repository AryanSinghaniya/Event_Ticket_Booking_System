import { render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import { EventCard } from '../src/components/events/EventCard';
import type { Event } from '../src/types/api';

const baseEvent: Event = {
  id: 'evt-1',
  code: 'CONC-2026',
  name: 'Indie Rock Night',
  venue: 'Palace Grounds',
  category: 'concert',
  startsAt: new Date(Date.now() + 24 * 60 * 60 * 1000).toISOString(),
  price: 150000,
  seatsAvailable: 25,
  createdAt: new Date().toISOString(),
  updatedAt: new Date().toISOString(),
};

describe('EventCard', () => {
  it('disables the Book button with "Sold out" when seatsAvailable is 0', () => {
    render(
      <EventCard
        event={{ ...baseEvent, seatsAvailable: 0 }}
        isStarted={false}
        onBook={vi.fn()}
      />
    );

    const button = screen.getByRole('button', { name: 'Sold out' });
    expect(button).toBeDisabled();
    expect(screen.getAllByText('Sold out').length).toBeGreaterThanOrEqual(1);
  });

  it('disables the Book button with "Started" when the event has started', () => {
    render(
      <EventCard
        event={{ ...baseEvent, seatsAvailable: 10 }}
        isStarted={true}
        onBook={vi.fn()}
      />
    );

    const button = screen.getByRole('button', { name: 'Started' });
    expect(button).toBeDisabled();
  });

  it('enables "Book tickets" when upcoming and seats are available', () => {
    render(<EventCard event={baseEvent} isStarted={false} onBook={vi.fn()} />);

    const button = screen.getByRole('button', { name: 'Book tickets' });
    expect(button).toBeEnabled();
  });
});
