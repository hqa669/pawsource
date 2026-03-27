# CLAUDE.md — PawSource Project Rules

> This file is injected into every AI coding session (Claude Code, Codex, Cursor).
> It is the single source of truth for how code is written in this project.
> Last updated: 2026-03-27 | Phase: MVP (Phase 1)

---

## Project overview

PawSource is a cross-border e-commerce marketplace connecting US pet owners with Chinese pet food suppliers. The platform handles product discovery, credit card payments with escrow, FDA/customs compliance, cross-border logistics, and last-mile US delivery.

**Current phase:** MVP — single supplier, 10-20 SKUs, web only, Stripe test mode, DHL direct shipping.

---

## Tech stack (locked versions)

| Layer           | Technology              | Version   |
|-----------------|-------------------------|-----------|
| Language        | TypeScript              | 5.4+      |
| Runtime         | Node.js                 | 20 LTS    |
| Backend framework | NestJS                | 10.x      |
| ORM             | Prisma                  | 5.x       |
| Database        | PostgreSQL              | 16        |
| Cache           | Redis                   | 7.x       |
| Search          | Elasticsearch (OpenSearch) | 2.x    |
| Frontend        | Next.js (React)         | 14.x      |
| Styling         | Tailwind CSS            | 3.x       |
| Auth            | Auth0                   | latest    |
| Payments        | Stripe (Connect)        | latest    |
| Testing         | Vitest + Supertest      | latest    |
| Package manager | pnpm                    | 9.x       |
| Monorepo        | Turborepo               | latest    |

**DO NOT** introduce alternative libraries without creating an ADR in `docs/adr/`.

---

## Monorepo structure

```
pawsource/
├── packages/
│   ├── types/          # @pawsource/types — shared TypeScript interfaces
│   ├── db/             # @pawsource/db — Prisma schema + client
│   ├── utils/          # @pawsource/utils — shared helpers
│   └── eslint-config/  # @pawsource/eslint-config — shared lint rules
├── services/
│   ├── catalog-service/
│   ├── order-service/
│   ├── payment-service/
│   ├── shipping-service/
│   └── user-service/
├── apps/
│   ├── web/            # Next.js buyer storefront
│   ├── admin/          # React admin dashboard
│   └── supplier-portal/# Next.js supplier-facing portal
├── docs/
│   └── adr/            # Architecture Decision Records
└── scripts/            # Dev tooling, seed data, migrations
```

---

## Naming conventions

### Files and directories
- **Files:** `kebab-case.ts` (e.g., `order-status.ts`, `create-order.dto.ts`)
- **Test files:** `*.test.ts` colocated next to source (e.g., `order.service.test.ts`)
- **Directories:** `kebab-case/`
- **NestJS modules:** one module per directory, barrel export via `index.ts`

### Code
- **Classes:** `PascalCase` (e.g., `OrderService`, `CreateOrderDto`)
- **Interfaces/Types:** `PascalCase`, no `I` prefix (e.g., `Order`, not `IOrder`)
- **Functions/variables:** `camelCase`
- **Constants:** `UPPER_SNAKE_CASE`
- **Enums:** `PascalCase` name, `UPPER_SNAKE_CASE` values
- **Database columns:** `snake_case` (Prisma maps to camelCase in code)
- **API endpoints:** `kebab-case` (e.g., `/api/v1/order-items`)
- **Event names:** `domain.action.past_tense` (e.g., `order.payment.captured`)

### Shared types rule
All types that cross service boundaries MUST be defined in `@pawsource/types`.
Never define a local interface for data that comes from another service.

---

## API response format

ALL API endpoints return this envelope. No exceptions.

```typescript
// Success
{
  success: true,
  data: T,
  meta?: {
    page?: number;
    pageSize?: number;
    total?: number;
  }
}

// Error
{
  success: false,
  error: {
    code: string;       // e.g., "ORDER_NOT_FOUND"
    message: string;    // Human-readable
    details?: unknown;  // Validation errors, debug info (dev only)
  }
}
```

**HTTP status codes:**
- 200: Success (GET, PUT, PATCH)
- 201: Created (POST that creates a resource)
- 204: No content (DELETE)
- 400: Validation error
- 401: Not authenticated
- 403: Not authorized (role mismatch)
- 404: Resource not found
- 409: Conflict (duplicate, state violation)
- 422: Business logic error (e.g., order cannot be cancelled in this state)
- 500: Internal server error (never expose internals to client)

---

## Error handling

ALWAYS use the shared error classes from `@pawsource/utils`:

```typescript
import { AppError, NotFoundError, ValidationError, ConflictError } from '@pawsource/utils';

// In service layer
throw new NotFoundError('ORDER_NOT_FOUND', `Order ${id} not found`);

// In controller layer — the global exception filter handles conversion to API response
```

**NEVER:**
- Throw raw `Error` objects
- Return error responses manually in controllers (use the exception filter)
- Swallow errors silently — always log with context
- Expose stack traces or internal details in production responses

---

## Database rules

### Prisma is the only way to access the database
- **NEVER** write raw SQL unless for a migration or a complex report query
- **NEVER** use `prisma.$queryRaw` in service code without explicit approval in an ADR
- All database access goes through a repository class (e.g., `OrderRepository`)
- Services call repositories, never Prisma directly

### Schema conventions
- Every table has: `id` (UUID), `created_at` (DateTime), `updated_at` (DateTime)
- Use `@default(uuid())` for IDs
- Use `@updatedAt` for updated_at
- Soft delete: add `deleted_at DateTime?` — never use hard delete for business entities
- All foreign keys have explicit `onDelete` behavior
- Indexes: add explicit indexes for any column used in WHERE, JOIN, or ORDER BY

### Migrations
- Migration files are IMMUTABLE after merge to main
- One migration per logical change
- Always include both `up` and rollback steps in comments
- Test migrations against a copy of production data before deploying

---

## Authentication and authorization

- Auth0 handles authentication (JWT tokens)
- Access token: 15-minute expiry, contains `sub`, `role`, `permissions`
- Refresh token: 7-day expiry, rotated on each use
- API routes use `@Auth()` decorator (NestJS guard)
- Role-based access: `@Roles('buyer')`, `@Roles('supplier')`, `@Roles('admin')`
- Service-to-service calls use internal API keys (not JWT)

**NEVER:**
- Store tokens in localStorage (use httpOnly cookies)
- Include sensitive data in JWT payload
- Skip auth on any endpoint (even health checks should be rate-limited)

---

## Service communication

### Synchronous (REST)
- Service-to-service calls use an internal HTTP client with retry + circuit breaker
- Timeout: 5 seconds for reads, 15 seconds for writes
- Always include correlation ID in headers (`x-correlation-id`)

### Asynchronous (events via SQS)
- Event schema defined in `@pawsource/types/events/`
- Events are immutable facts: `order.placed`, `payment.captured`, `shipment.delivered`
- Consumer must be idempotent (same event processed twice = same result)
- Dead letter queue for failed events (3 retries, then DLQ)
- Log every event publish and consume with correlation ID

---

## Testing requirements

- **Unit tests:** Every service method, every utility function
- **Integration tests:** Every API endpoint with real database (use test containers)
- **Coverage gate:** 80% line coverage minimum per service
- **Test naming:** `describe('OrderService')` → `it('should throw NOT_FOUND when order does not exist')`
- **Test data:** Use factory functions from `@pawsource/utils/testing`, never hardcoded objects
- **Mocking:** Mock external services (Stripe, DHL), never mock your own repositories in integration tests

---

## Logging

Use `pino` logger with structured JSON output:

```typescript
logger.info({ orderId, userId, action: 'order.created' }, 'Order created successfully');
logger.error({ orderId, err, action: 'payment.failed' }, 'Payment authorization failed');
```

**ALWAYS** include: `action`, relevant entity IDs, correlation ID.
**NEVER** log: passwords, full credit card numbers, tokens, PII in plain text.

---

## Git workflow

- **Branch naming:** `phase-1/feat/add-checkout-flow`, `phase-2/fix/payment-timeout`
- **Commit messages:** Conventional Commits (`feat:`, `fix:`, `chore:`, `docs:`, `refactor:`)
- **PR requirements:** Passes CI, has description of what changed and why, references task ID
- **Main branch:** Always deployable. Never push directly.
- **Feature flags:** Use for incomplete features that span multiple PRs

---

## Things Cursor/Codex must NEVER do

1. **Never install a new dependency** without checking if an existing one covers the use case
2. **Never create a new database table** without a Prisma migration
3. **Never add a field to an API response** without updating `@pawsource/types`
4. **Never use `any` type** — use `unknown` with type guards, or define a proper type
5. **Never write business logic in a controller** — controllers call services, services contain logic
6. **Never access another service's database** — go through the API or event system
7. **Never hardcode secrets, URLs, or config values** — use environment variables via `@nestjs/config`
8. **Never skip error handling** — every async operation needs try/catch or .catch()
9. **Never create a utility function** that already exists in `@pawsource/utils`
10. **Never use `console.log`** — use the pino logger

---

## Current phase context (update each phase)

### Phase 1 — MVP (Months 1-4)
- Single supplier (hardcoded supplier_id for now, but design for multi-supplier)
- Web storefront only (no mobile app yet)
- Stripe test mode (flip to live via env var)
- DHL eCommerce only (no multi-carrier rate shopping)
- FDA compliance: manual review with validation gate at listing time
- Fixed shipping rates (no real-time carrier quotes)
- 10-20 SKUs in catalog

### What to prepare for Phase 2
- Design all database schemas to support multiple suppliers from day one
- Use feature flags for supplier self-service features
- Keep shipping abstraction generic (interface, not DHL-specific)
- Keep payment abstraction generic (interface, not Stripe-specific)
