import axios from 'axios';
import { getApiBaseUrl } from './client';
import type { HealthResponse } from '../types';

/** Public health check (no auth). Uses same base URL as apiClient. */
export async function getHealth(): Promise<HealthResponse> {
  const baseURL = getApiBaseUrl();
  const { data } = await axios.get<HealthResponse>(`${baseURL}/api/health`);
  return data;
}
