// =============================================================================
// Correlation ID — traces a request across services
// =============================================================================
// Every API request gets a correlation ID. Pass it in x-correlation-id header
// when making service-to-service calls. Include it in every log line.
// =============================================================================

import { randomUUID } from 'crypto';
import { AsyncLocalStorage } from 'async_hooks';

const correlationStorage = new AsyncLocalStorage<string>();

/** Get the current correlation ID (or generate one) */
export function getCorrelationId(): string {
  return correlationStorage.getStore() ?? randomUUID();
}

/** Run a function with a specific correlation ID */
export function withCorrelationId<T>(id: string, fn: () => T): T {
  return correlationStorage.run(id, fn);
}

/** Generate a new correlation ID */
export function generateCorrelationId(): string {
  return randomUUID();
}

/** Header name for correlation ID */
export const CORRELATION_HEADER = 'x-correlation-id';
