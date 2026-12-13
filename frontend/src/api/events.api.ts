import type { Event, EventPayload, EventSearchParams } from '../types/api';
import { apiClient } from './client';

function buildSearchQueryString(params: EventSearchParams): string {
  const search = new URLSearchParams();

  if (params.name?.trim()) {
    search.set('name', params.name.trim());
  }
  if (params.venue?.trim()) {
    search.set('venue', params.venue.trim());
  }
  if (params.category) {
    search.set('category', params.category);
  }
  if (params.from) {
    search.set('from', params.from);
  }
  if (params.to) {
    search.set('to', params.to);
  }
  if (params.minPrice !== undefined) {
    search.set('minPrice', String(params.minPrice));
  }
  if (params.maxPrice !== undefined) {
    search.set('maxPrice', String(params.maxPrice));
  }

  const query = search.toString();
  return query ? `?${query}` : '';
}

export const eventsApi = {
  listUpcoming(): Promise<{ events: Event[] }> {
    return apiClient.get<{ events: Event[] }>('/events');
  },

  searchUpcoming(params: EventSearchParams = {}): Promise<{ events: Event[] }> {
    return apiClient.get<{ events: Event[] }>(
      `/events/search${buildSearchQueryString(params)}`
    );
  },

  create(payload: EventPayload): Promise<{ event: Event }> {
    return apiClient.post<{ event: Event }>('/events', payload);
  },

  update(id: string, payload: EventPayload): Promise<{ event: Event }> {
    return apiClient.put<{ event: Event }>(`/events/${id}`, payload);
  },

  remove(id: string): Promise<void> {
    return apiClient.delete<void>(`/events/${id}`);
  },

  addSeats(id: string, seats: number): Promise<{ event: Event }> {
    return apiClient.post<{ event: Event }>(`/events/${id}/add-seats`, { seats });
  },
};
