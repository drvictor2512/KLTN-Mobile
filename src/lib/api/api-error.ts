import axios from 'axios';

interface BackendErrorPayload {
  statusCode?: unknown;
  error?: unknown;
  message?: unknown;
  code?: unknown;
  path?: unknown;
  timestamp?: unknown;
}

export interface ApiErrorOptions {
  status: number;
  code?: string;
  details?: unknown;
}

export class ApiError extends Error {
  readonly status: number;
  readonly code?: string;
  readonly details?: unknown;

  constructor(message: string, options: ApiErrorOptions) {
    super(message);
    this.name = 'ApiError';
    this.status = options.status;
    this.code = options.code;
    this.details = options.details;
  }
}

function readMessage(value: unknown): string | null {
  if (typeof value === 'string' && value.trim()) {
    return value;
  }

  if (Array.isArray(value)) {
    const messages = value.filter(
      (item): item is string =>
        typeof item === 'string' && Boolean(item.trim()),
    );

    return messages.length > 0 ? messages.join(' ') : null;
  }

  return null;
}

export function normalizeApiError(error: unknown): ApiError {
  if (error instanceof ApiError) {
    return error;
  }

  if (!axios.isAxiosError(error)) {
    return new ApiError('Đã xảy ra lỗi không mong muốn. Vui lòng thử lại.', {
      status: 0,
    });
  }

  const payload = error.response?.data as BackendErrorPayload | undefined;
  const status = error.response?.status ?? 0;
  const message =
    readMessage(payload?.message) ??
    (status === 0
      ? 'Không thể kết nối đến máy chủ. Vui lòng kiểm tra kết nối mạng.'
      : 'Yêu cầu không thể được xử lý. Vui lòng thử lại.');

  return new ApiError(message, {
    status,
    code: typeof payload?.code === 'string' ? payload.code : undefined,
    details: payload,
  });
}
