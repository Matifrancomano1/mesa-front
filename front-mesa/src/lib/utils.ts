import { clsx, type ClassValue } from 'clsx';
import type { ErrorResponse } from '@/types';
import axios from 'axios';

export function cn(...inputs: ClassValue[]) {
  return clsx(inputs);
}

/**
 * Format an ISO date string to 'dd/MM/yyyy'
 */
export function formatDate(dateStr?: string | null): string {
  if (!dateStr) return '—';
  const d = new Date(dateStr);
  if (isNaN(d.getTime())) return '—';
  return d.toLocaleDateString('es-AR', { day: '2-digit', month: '2-digit', year: 'numeric' });
}

/**
 * Format an ISO datetime string to 'dd/MM/yyyy HH:mm'
 */
export function formatDateTime(dateStr?: string | null): string {
  if (!dateStr) return '—';
  const d = new Date(dateStr);
  if (isNaN(d.getTime())) return '—';
  return d.toLocaleString('es-AR', {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
}

/**
 * Format an ISO date relative to now (e.g. 'hace 2 días')
 */
export function formatRelative(dateStr?: string | null): string {
  if (!dateStr) return '—';
  const d = new Date(dateStr);
  if (isNaN(d.getTime())) return '—';
  const diff = Date.now() - d.getTime();
  const minutes = Math.floor(diff / 60000);
  if (minutes < 1) return 'ahora';
  if (minutes < 60) return `hace ${minutes} min`;
  const hours = Math.floor(minutes / 60);
  if (hours < 24) return `hace ${hours}h`;
  const days = Math.floor(hours / 24);
  if (days < 30) return `hace ${days} días`;
  const months = Math.floor(days / 30);
  if (months < 12) return `hace ${months} meses`;
  return `hace ${Math.floor(months / 12)} años`;
}

/**
 * Extract a user-friendly error message from an Axios error
 */
export function getErrorMessage(err: unknown): string {
  if (axios.isAxiosError(err)) {
    const data = err.response?.data as ErrorResponse | undefined;
    if (data?.message) return data.message;
    if (data?.error) return data.error;
    return `Error ${err.response?.status ?? 'de red'}`;
  }
  if (err instanceof Error) return err.message;
  return 'Error desconocido';
}
