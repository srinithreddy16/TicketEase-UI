import axios, { type AxiosError } from 'axios';
import type { Role } from '../types';

const STORAGE_USERNAME = 'ticketease_username';
const STORAGE_PASSWORD = 'ticketease_password';
const STORAGE_ROLE = 'ticketease_role';

export interface StoredCredentials {
  username: string;
  password: string;
  role?: Role;
}

export function getStoredCredentials(): StoredCredentials | null {
  const username = sessionStorage.getItem(STORAGE_USERNAME);
  const password = sessionStorage.getItem(STORAGE_PASSWORD);
  if (!username || !password) return null;
  const role = sessionStorage.getItem(STORAGE_ROLE) as Role | null;
  return { username, password, role: role ?? undefined };
}

export function setStoredCredentials(
  username: string,
  password: string,
  role?: Role
): void {
  sessionStorage.setItem(STORAGE_USERNAME, username);
  sessionStorage.setItem(STORAGE_PASSWORD, password);
  if (role) {
    sessionStorage.setItem(STORAGE_ROLE, role);
  } else {
    sessionStorage.removeItem(STORAGE_ROLE);
  }
}

export function clearStoredCredentials(): void {
  sessionStorage.removeItem(STORAGE_USERNAME);
  sessionStorage.removeItem(STORAGE_PASSWORD);
  sessionStorage.removeItem(STORAGE_ROLE);
}

export function isAuthenticated(): boolean {
  return getStoredCredentials() !== null;
}

const DEFAULT_API_BASE_URL = 'http://localhost:8080';

/**
 * API base URL for all requests.
 * - In development: uses '' so requests go to same origin; Vite proxies /api to http://localhost:8080 (avoids CORS/network errors).
 * - In production: uses VITE_API_URL or http://localhost:8080 so requests go directly to the backend.
 */
export function getApiBaseUrl(): string {
  if (import.meta.env.DEV) {
    return ''; // Same-origin in dev so Vite proxy forwards /api to backend
  }
  const raw =
    typeof import.meta.env.VITE_API_URL === 'string'
      ? import.meta.env.VITE_API_URL.trim()
      : '';
  const base = raw.length > 0 ? raw : DEFAULT_API_BASE_URL;
  return base.replace(/\/+$/, '');
}

const baseURL = getApiBaseUrl();

export const apiClient = axios.create({
  baseURL,
  headers: { 'Content-Type': 'application/json' },
});

apiClient.interceptors.request.use((config) => {
  const creds = getStoredCredentials();
  if (creds) {
    const encoded = btoa(`${creds.username}:${creds.password}`);
    config.headers.Authorization = `Basic ${encoded}`;
  }
  return config;
});

apiClient.interceptors.response.use(
  (response) => response,
  (error: AxiosError) => {
    if (error.response?.status === 401) {
      clearStoredCredentials();
      window.location.href = '/login';
    }
    return Promise.reject(error);
  }
);
