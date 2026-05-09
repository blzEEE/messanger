import client from './client';

export interface AuthResponse {
  accessToken: string;
  user: {
    id: string;
    username: string;
    email: string;
    avatarUrl: string | null;
    isOnline: boolean;
    lastSeenAt: string | null;
  };
}

export const authApi = {
  register: (username: string, email: string, password: string) =>
    client.post<AuthResponse>('/auth/register', { username, email, password }),

  login: (email: string, password: string) =>
    client.post<AuthResponse>('/auth/login', { email, password }),

  refresh: () => client.post<AuthResponse>('/auth/refresh'),

  logout: () => client.post('/auth/logout'),
};
