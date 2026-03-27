// =============================================================================
// Common types — API envelope, pagination, base entity
// =============================================================================

/** Standard API success response */
export interface ApiResponse<T> {
  success: true;
  data: T;
  meta?: PaginationMeta;
}

/** Standard API error response */
export interface ApiErrorResponse {
  success: false;
  error: {
    code: string;
    message: string;
    details?: unknown;
  };
}

/** Pagination metadata */
export interface PaginationMeta {
  page: number;
  pageSize: number;
  total: number;
  totalPages: number;
}

/** Pagination query params */
export interface PaginationQuery {
  page?: number;
  pageSize?: number;
}

/** Base entity fields (every database table has these) */
export interface BaseEntity {
  id: string;
  createdAt: Date;
  updatedAt: Date;
}

/** Sort direction */
export type SortDirection = 'asc' | 'desc';

/** User roles */
export enum UserRole {
  BUYER = 'BUYER',
  SUPPLIER = 'SUPPLIER',
  ADMIN = 'ADMIN',
}

/** Currency codes used in the platform */
export type Currency = 'USD' | 'CNY';

/** Money value with currency */
export interface Money {
  amount: number;
  currency: Currency;
}
