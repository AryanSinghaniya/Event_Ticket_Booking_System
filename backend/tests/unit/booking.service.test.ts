import { Event } from '../../src/models/Event';
import { bookingRepository } from '../../src/repositories/booking.repository';
import { eventRepository } from '../../src/repositories/event.repository';
import { bookingService } from '../../src/services/booking.service';
import { createRegularUserAndToken } from '../helpers/auth.helper';

describe('bookingService compensation path', () => {
  afterEach(() => {
    jest.restoreAllMocks();
  });

  it('restores reserved seats and rethrows when booking creation fails', async () => {
    const { user } = await createRegularUserAndToken();
    const event = await Event.create({
      code: 'COMP-2026',
      name: 'Compensation Event',
      venue: 'Main Hall',
      category: 'concert',
      startsAt: new Date(Date.now() + 24 * 60 * 60 * 1000),
      price: 100000,
      seatsAvailable: 10,
    });

    const createSpy = jest
      .spyOn(bookingRepository, 'create')
      .mockRejectedValueOnce(new Error('Simulated booking write failure'));
    const incrementSpy = jest.spyOn(eventRepository, 'incrementSeats');

    await expect(
      bookingService.bookEvent(user._id.toString(), event._id.toString(), 4)
    ).rejects.toThrow('Simulated booking write failure');

    expect(createSpy).toHaveBeenCalledTimes(1);
    expect(incrementSpy).toHaveBeenCalledWith(event._id.toString(), 4);

    const refreshedEvent = await Event.findById(event._id);
    expect(refreshedEvent!.seatsAvailable).toBe(10);
  });
});
