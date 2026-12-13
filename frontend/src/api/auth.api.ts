import type { User } from '../types/api';
import { apiClient } from './client';

export interface RegisterPayload {
  name: string;
  email: string;
  password: string;
}

export interface LoginPayload {
  email: string;
  password: string;
}

export interface LoginResponse {
  token: string;
  user: User;
}

export const authApi = {
  register(payload: RegisterPayload): Promise<{ user: User }> {
    return apiClient.post<{ user: User }>('/auth/register', payload, { auth: false });
  },

  login(payload: LoginPayload): Promise<LoginResponse> {
    return apiClient.post<LoginResponse>('/auth/login', payload, { auth: false });
  },
};
