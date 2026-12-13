import mongoose from 'mongoose';
import { NotFoundError } from '../../src/errors/AppError';
import { eventRepository, EventDocument } from '../../src/repositories/event.repository';
import { eventService } from '../../src/services/event.service';

describe('eventService edge branches', () => {
  afterEach(() => {
    jest.restoreAllMocks();
  });

  it('throws NotFoundError when updateById returns null after initial findById', async () => {
    const id = new mongoose.Types.ObjectId().toString();
    const existing = {
      _id: id,
      code: 'CONF-1',
    } as unknown as EventDocument;

    jest.spyOn(eventRepository, 'findById').mockResolvedValueOnce(existing);
    jest.spyOn(eventRepository, 'findByCodeExcludingId').mockResolvedValueOnce(null);
    jest.spyOn(eventRepository, 'updateById').mockResolvedValueOnce(null);

    await expect(
      eventService.updateEvent(id, {
        code: 'CONF-1',
        name: 'Updated Name',
        venue: 'Hall',
        category: 'conference',
        startsAt: new Date(Date.now() + 24 * 60 * 60 * 1000),
        price: 100000,
        seatsAvailable: 50,
      })
    ).rejects.toThrow(NotFoundError);
  });

  it('treats whitespace-only name/venue filters as undefined in searchUpcomingEvents', async () => {
    const searchSpy = jest
      .spyOn(eventRepository, 'searchUpcoming')
      .mockResolvedValueOnce([]);

    await eventService.searchUpcomingEvents({ name: '   ', venue: '   ' });

    expect(searchSpy).toHaveBeenCalledWith(
      {
        namePattern: undefined,
        venuePattern: undefined,
        category: undefined,
        from: undefined,
        to: undefined,
        minPrice: undefined,
        maxPrice: undefined,
      },
      expect.any(Date)
    );
  });
});
