import { apiClient } from './client';
import type {
  Ticket,
  CreateTicketPayload,
  UpdateTicketPayload,
  AssignTicketPayload,
} from '../types';

export async function getTickets(): Promise<Ticket[]> {
  const { data } = await apiClient.get<Ticket[]>('/api/tickets');
  return data;
}

export async function getTicket(id: number | string): Promise<Ticket> {
  const { data } = await apiClient.get<Ticket>(`/api/tickets/${id}`);
  return data;
}

export async function createTicket(
  payload: CreateTicketPayload
): Promise<Ticket> {
  const { data } = await apiClient.post<Ticket>('/api/tickets', payload);
  return data;
}

export async function updateTicket(
  id: number | string,
  payload: UpdateTicketPayload
): Promise<Ticket> {
  const { data } = await apiClient.put<Ticket>(`/api/tickets/${id}`, payload);
  return data;
}

export async function assignTicket(
  id: number | string,
  payload: AssignTicketPayload
): Promise<Ticket> {
  const { data } = await apiClient.put<Ticket>(
    `/api/tickets/${id}/assign`,
    payload
  );
  return data;
}

export async function deleteTicket(id: number | string): Promise<void> {
  await apiClient.delete(`/api/tickets/${id}`);
}
