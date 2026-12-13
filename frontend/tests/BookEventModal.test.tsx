import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import { BookEventModal } from '../src/components/events/BookEventModal';
import type { Event } from '../src/types/api';

const sampleEvent: Event = {
  id: 'evt-2',
  code: 'CONF-2026',
  name: 'TypeScript Summit',
  venue: 'Convention Center',
  category: 'conference',
  startsAt: new Date(Date.now() + 48 * 60 * 60 * 1000).toISOString(),
  price: 150000, // ₹1,500 in paise
  seatsAvailable: 2,
  createdAt: new Date().toISOString(),
  updatedAt: new Date().toISOString(),
};

describe('BookEventModal', () => {
  it('enforces ticket counter bounds (1 to seatsAvailable) and updates live total price', async () => {
    const user = userEvent.setup();

    render(
      <BookEventModal
        event={sampleEvent}
        onClose={vi.fn()}
        onSuccess={vi.fn()}
      />
    );

    const decreaseBtn = screen.getByRole('button', { name: 'Decrease tickets' });
    const increaseBtn = screen.getByRole('button', { name: 'Increase tickets' });

    expect(decreaseBtn).toBeDisabled();
    expect(increaseBtn).toBeEnabled();
    expect(screen.getByText('₹1,500')).toBeInTheDocument();

    await user.click(increaseBtn);

    expect(screen.getByLabelText('2 tickets selected')).toBeInTheDocument();
    expect(screen.getByText('₹3,000')).toBeInTheDocument();
    expect(increaseBtn).toBeDisabled();
    expect(decreaseBtn).toBeEnabled();

    await user.click(decreaseBtn);

    expect(screen.getByLabelText('1 tickets selected')).toBeInTheDocument();
    expect(screen.getByText('₹1,500')).toBeInTheDocument();
    expect(decreaseBtn).toBeDisabled();
    expect(increaseBtn).toBeEnabled();
  });
});
