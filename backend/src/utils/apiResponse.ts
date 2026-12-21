import { Response } from 'express';

export interface SuccessEnvelope<T> {
  status: 'success';
  data: T;
  meta?: Record<string, unknown>;
}

/**
 * Sends a standardized JSON success response.
 */
export function sendSuccess<T>(
  res: Response,
  statusCode: number,
  data: T,
  meta?: Record<string, unknown>
): void {
  const payload: SuccessEnvelope<T> = meta
    ? { status: 'success', data, meta }
    : { status: 'success', data };
  res.status(statusCode).json(payload);
}
