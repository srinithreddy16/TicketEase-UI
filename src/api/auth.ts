import { apiClient } from './client';
import type { User } from '../types';
import type { RegisterPayload } from '../types';

export async function register(
  username: string,
  password: string,
  role: 'USER' | 'ADMIN'
): Promise<User> {
  const payload: RegisterPayload = { username, password, role };
  const { data } = await apiClient.post<User>('/api/auth/register', payload);
  return data;
}
