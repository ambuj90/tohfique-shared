/** Machine-readable error codes returned in `ApiError.error.code`. */
export const ERROR_CODES = [
  'BAD_REQUEST',
  'VALIDATION_FAILED',
  'UNAUTHENTICATED',
  'TOKEN_EXPIRED',
  'FORBIDDEN',
  'NOT_FOUND',
  'CONFLICT',
  'PAYLOAD_TOO_LARGE',
  'UNSUPPORTED_MEDIA_TYPE',
  'RATE_LIMITED',
  'INTERNAL',
  'SERVICE_UNAVAILABLE',
] as const;
export type ErrorCode = (typeof ERROR_CODES)[number];

export interface FieldIssue {
  path: string;
  message: string;
}

/** Successful response envelope. */
export interface ApiSuccess<T, M = undefined> {
  data: T;
  meta?: M;
}

/** Error response envelope. */
export interface ApiError {
  error: {
    code: ErrorCode;
    message: string;
    details?: FieldIssue[];
    requestId?: string;
  };
}

export type ApiResponse<T, M = undefined> = ApiSuccess<T, M> | ApiError;

/** Meta block for cursor-paginated lists. */
export interface CursorMeta {
  nextCursor: string | null;
  prevCursor?: string | null;
  hasMore: boolean;
}

export function isApiError(value: unknown): value is ApiError {
  return (
    typeof value === 'object' &&
    value !== null &&
    'error' in value &&
    typeof (value as ApiError).error?.code === 'string'
  );
}

/** Response body of GET /health. */
export interface HealthStatus {
  status: 'ok' | 'degraded';
  uptimeSec: number;
  version: string;
  checks: {
    database: 'up' | 'down';
  };
}
