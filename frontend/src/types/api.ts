export type UserRole = 'user' | 'admin';

export interface User {
  id: string;
  name: string;
  email: string;
  role: UserRole;
  createdAt: string;
  updatedAt: string;
}

export type EventCategory = 'concert' | 'conference' | 'sports' | 'theatre';

export interface Event {
  id: string;
  code: string;
  name: string;
  venue: string;
  category: EventCategory;
  startsAt: string;
  price: number;
  seatsAvailable: number;
  createdAt: string;
  updatedAt: string;
}

export interface EventPayload {
  code: string;
  name: string;
  venue: string;
  category: EventCategory;
  startsAt: string;
  price: number;
  seatsAvailable: number;
}

export interface EventSearchParams {
  name?: string;
  venue?: string;
  category?: EventCategory;
  from?: string;
  to?: string;
  minPrice?: number;
  maxPrice?: number;
}

export type BookingStatus = 'confirmed' | 'cancelled';

export interface Booking {
  id: string;
  user: string;
  event: string;
  tickets: number;
  unitPrice: number;
  totalPrice: number;
  status: BookingStatus;
  bookedAt: string;
  cancelledAt?: string;
}

export interface PopulatedBookingEvent {
  id: string;
  code: string;
  name: string;
  venue: string;
  category: EventCategory;
  startsAt: string;
}

export interface BookingWithEvent extends Omit<Booking, 'event'> {
  event: PopulatedBookingEvent;
}

export interface ApiErrorBody {
  error?: {
    code?: string;
    message?: string;
  };
}
