import type { Booking, BookingWithEvent } from '../types/api';
import { apiClient } from './client';

export const bookingsApi = {
  bookEvent(eventId: string, tickets: number): Promise<{ booking: Booking }> {
    return apiClient.post<{ booking: Booking }>(`/events/${eventId}/book`, { tickets });
  },

  getMine(): Promise<{ bookings: BookingWithEvent[] }> {
    return apiClient.get<{ bookings: BookingWithEvent[] }>('/bookings/me');
  },

  cancel(bookingId: string): Promise<{ booking: Booking }> {
    return apiClient.post<{ booking: Booking }>(`/bookings/${bookingId}/cancel`);
  },
};
