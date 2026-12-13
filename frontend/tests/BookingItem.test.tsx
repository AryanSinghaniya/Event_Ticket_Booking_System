import { render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import { BookingItem } from '../src/components/bookings/BookingItem';
import type { BookingWithEvent } from '../src/types/api';

const futureStartsAt = new Date(Date.now() + 48 * 60 * 60 * 1000).toISOString();

const baseBooking: BookingWithEvent = {
  id: 'bkg-1',
  user: 'usr-1',
  event: {
    id: 'evt-1',
    code: 'THTR-1',
    name: 'Hamlet Live',
    venue: 'Ranga Shankara',
    category: 'theatre',
    startsAt: futureStartsAt,
  },
  tickets: 2,
  unitPrice: 99900,
  totalPrice: 199800,
  status: 'confirmed',
  bookedAt: new Date().toISOString(),
};

describe('BookingItem', () => {
  it('hides the Cancel button for cancelled bookings', () => {
    render(
      <BookingItem
        booking={{
          ...baseBooking,
          status: 'cancelled',
          cancelledAt: new Date().toISOString(),
        }}
        nowMs={Date.now()}
        onRequestCancel={vi.fn()}
      />
    );

    expect(screen.getByText('cancelled')).toBeInTheDocument();
    expect(
      screen.queryByRole('button', { name: /cancel booking/i })
    ).not.toBeInTheDocument();
  });

  it('shows the Cancel button for confirmed upcoming bookings', () => {
    render(
      <BookingItem
        booking={baseBooking}
        nowMs={Date.now()}
        onRequestCancel={vi.fn()}
      />
    );

    expect(screen.getByText('confirmed')).toBeInTheDocument();
    expect(
      screen.getByRole('button', { name: /cancel booking/i })
    ).toBeEnabled();
  });
});
