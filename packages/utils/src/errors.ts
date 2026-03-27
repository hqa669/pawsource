// =============================================================================
// Shared error classes — use these in ALL services, never throw raw Error
// =============================================================================

export class AppError extends Error {
  public readonly code: string;
  public readonly statusCode: number;
  public readonly details?: unknown;

  constructor(code: string, message: string, statusCode: number, details?: unknown) {
    super(message);
    this.name = 'AppError';
    this.code = code;
    this.statusCode = statusCode;
    this.details = details;
    Object.setPrototypeOf(this, new.target.prototype);
  }

  toJSON() {
    return {
      success: false as const,
      error: {
        code: this.code,
        message: this.message,
        ...(process.env.NODE_ENV !== 'production' && this.details
          ? { details: this.details }
          : {}),
      },
    };
  }
}

/** 400 — Validation error (bad input) */
export class ValidationError extends AppError {
  constructor(code: string, message: string, details?: unknown) {
    super(code, message, 400, details);
    this.name = 'ValidationError';
  }
}

/** 401 — Not authenticated */
export class UnauthorizedError extends AppError {
  constructor(message = 'Authentication required') {
    super('UNAUTHORIZED', message, 401);
    this.name = 'UnauthorizedError';
  }
}

/** 403 — Not authorized (wrong role / permissions) */
export class ForbiddenError extends AppError {
  constructor(message = 'Insufficient permissions') {
    super('FORBIDDEN', message, 403);
    this.name = 'ForbiddenError';
  }
}

/** 404 — Resource not found */
export class NotFoundError extends AppError {
  constructor(code: string, message: string) {
    super(code, message, 404);
    this.name = 'NotFoundError';
  }
}

/** 409 — Conflict (duplicate, invalid state transition) */
export class ConflictError extends AppError {
  constructor(code: string, message: string, details?: unknown) {
    super(code, message, 409, details);
    this.name = 'ConflictError';
  }
}

/** 422 — Business logic error */
export class BusinessError extends AppError {
  constructor(code: string, message: string, details?: unknown) {
    super(code, message, 422, details);
    this.name = 'BusinessError';
  }
}

/** 500 — Internal server error (wrap unexpected errors) */
export class InternalError extends AppError {
  constructor(message = 'Internal server error', details?: unknown) {
    super('INTERNAL_ERROR', message, 500, details);
    this.name = 'InternalError';
  }
}
