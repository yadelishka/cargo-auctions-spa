import { API_BASE } from '@/shared/config/env';
import type { HTTPValidationError } from './types';

export class ApiError extends Error {
  status: number;
  body: unknown;
  constructor(status: number, body: unknown, message?: string) {
    super(message ?? `API error ${status}`);
    this.name = 'ApiError';
    this.status = status;
    this.body = body;
  }
}

export class ValidationApiError extends ApiError {
  detail: HTTPValidationError['detail'];
  constructor(body: HTTPValidationError) {
    super(422, body, 'Validation error');
    this.name = 'ValidationApiError';
    this.detail = body.detail;
  }

  /** Flatten FastAPI-style loc/msg into a field -> message map. */
  fieldErrors(): Record<string, string> {
    const out: Record<string, string> = {};
    for (const item of this.detail) {
      const field = item.loc[item.loc.length - 1];
      if (typeof field === 'string') out[field] = item.msg;
    }
    return out;
  }
}

type RequestOptions = {
  method?: 'GET' | 'POST';
  body?: unknown;
  signal?: AbortSignal;
};

export async function apiFetch<T>(path: string, opts: RequestOptions = {}): Promise<T> {
  const { method = 'GET', body, signal } = opts;
  const res = await fetch(`${API_BASE}${path}`, {
    method,
    headers: body ? { 'Content-Type': 'application/json' } : undefined,
    body: body ? JSON.stringify(body) : undefined,
    signal,
  });

  const isJson = res.headers.get('content-type')?.includes('application/json');
  const payload = isJson ? await res.json() : null;

  if (!res.ok) {
    if (res.status === 422) throw new ValidationApiError(payload as HTTPValidationError);
    throw new ApiError(res.status, payload);
  }
  return payload as T;
}
