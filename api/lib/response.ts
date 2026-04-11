import { Response } from 'express';
import { ApiResponse } from '../types.js';

export function sendSuccess<T>(
  res: Response,
  data?: T,
  message?: string
) {
  const response: ApiResponse<T> = {
    success: true,
    data,
    message,
  };
  return res.json(response);
}

export function sendError(
  res: Response,
  error: string,
  statusCode = 400
) {
  const response: ApiResponse = {
    success: false,
    error,
  };
  return res.status(statusCode).json(response);
}

export function sendPaginated<T>(
  res: Response,
  items: T[],
  total: number,
  page: number,
  pageSize: number
) {
  return sendSuccess(res, {
    items,
    total,
    page,
    pageSize,
  });
}
