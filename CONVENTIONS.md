# CONVENTIONS.md — PawSource Architecture Patterns

> Reference for both developers and AI coding tools.
> Update at the start of each development phase.

---

## Domain glossary

| Term | Definition |
|------|-----------|
| **Buyer** | US-based customer purchasing pet food |
| **Supplier** | Chinese pet food manufacturer/distributor |
| **SKU** | Stock Keeping Unit — a specific product variant |
| **Escrow** | Payment held by platform until delivery confirmed |
| **Prior Notice** | FDA filing required before importing food products |
| **HS Code** | Harmonized System code for customs classification |
| **AAFCO** | Association of American Feed Control Officials (labeling standards) |
| **CBP** | US Customs and Border Protection |
| **GMV** | Gross Merchandise Value (total sales before fees) |

---

## Order state machine

```
placed → payment_held → supplier_confirmed → shipped_cn →
customs_clearing → in_transit_us → delivered → settled
```

**Failure states:**
- `cancelled` — from placed, payment_held, or supplier_confirmed
- `disputed` — from delivered (buyer reports issue within 14 days)

**Rules:**
- Transitions are ONE-WAY only (no going backwards)
- Every transition is logged as an event with timestamp and actor
- The order service is the single owner of state transitions
- Other services react to state change events, never set order state directly

---

## Service boundaries

### Catalog service
- **Owns:** products, categories, images, search index
- **Does not own:** pricing (computed at checkout with current FX rates)
- **Publishes:** `product.listed`, `product.updated`, `product.delisted`

### Order service (saga orchestrator)
- **Owns:** orders, order items, cart, order state machine
- **Orchestrates:** checkout saga (payment → compliance check → supplier notification)
- **Publishes:** `order.placed`, `order.confirmed`, `order.cancelled`, `order.delivered`, `order.settled`

### Payment service
- **Owns:** payment intents, escrow state, refunds, supplier payouts
- **Does not own:** order state (reacts to order events)
- **Publishes:** `payment.authorized`, `payment.captured`, `payment.refunded`, `payout.initiated`

### Shipping service
- **Owns:** shipments, tracking events, customs documents
- **Does not own:** order state or payment state
- **Publishes:** `shipment.created`, `shipment.in_transit`, `shipment.customs_clearing`, `shipment.delivered`

### User service
- **Owns:** user accounts, profiles, addresses, authentication
- **Publishes:** `user.registered`, `user.verified`

---

## Checkout saga (orchestration pattern)

The order service orchestrates checkout as a saga with compensating transactions:

```
1. Order service: Create order (PLACED)
2. Payment service: Authorize card → success? continue : cancel order
3. Compliance service: Validate products → pass? continue : cancel + release hold
4. Supplier service: Notify supplier → confirmed? continue : cancel + release hold
5. Order service: Update to SUPPLIER_CONFIRMED
```

If any step fails, compensating transactions run in reverse order.

---

## Repository pattern

Every service uses repositories to abstract database access:

```typescript
// order.repository.ts
@Injectable()
export class OrderRepository {
  constructor(private prisma: PrismaService) {}

  async findById(id: string): Promise<Order | null> {
    const record = await this.prisma.order.findUnique({ where: { id } });
    return record ? this.toDomain(record) : null;
  }

  async create(data: CreateOrderData): Promise<Order> {
    const record = await this.prisma.order.create({ data: this.toPersistence(data) });
    return this.toDomain(record);
  }

  // Map between Prisma model and domain model
  private toDomain(record: PrismaOrder): Order { /* ... */ }
  private toPersistence(domain: CreateOrderData): PrismaCreateInput { /* ... */ }
}
```

**Rules:**
- Repositories return domain objects, not Prisma models
- Mapping between Prisma and domain happens inside the repository
- Services never import from `@prisma/client` directly
- Complex queries can use Prisma's query builder but must stay in the repository

---

## Environment variable conventions

```bash
# Database
DATABASE_URL=postgresql://user:pass@localhost:5432/pawsource

# Service URLs (for inter-service communication)
CATALOG_SERVICE_URL=http://localhost:3001
ORDER_SERVICE_URL=http://localhost:3002
PAYMENT_SERVICE_URL=http://localhost:3003

# External services
STRIPE_SECRET_KEY=sk_test_...
STRIPE_WEBHOOK_SECRET=whsec_...
AUTH0_DOMAIN=pawsource.auth0.com
AUTH0_CLIENT_ID=...
AUTH0_AUDIENCE=https://api.pawsource.com

# Feature flags
FEATURE_MULTI_SUPPLIER=false
FEATURE_REAL_TIME_SHIPPING=false

# Runtime
NODE_ENV=development
LOG_LEVEL=debug
PORT=3000
```

**Rules:**
- Validate all env vars at startup using zod (fail fast if missing)
- Never use `process.env` directly — use NestJS ConfigService
- Secrets go in `.env.local` (gitignored), not `.env`
- Feature flags are booleans, prefixed with `FEATURE_`

---

## Frontend conventions (Next.js)

- **App Router** (not Pages Router)
- **Server Components** by default, `'use client'` only when needed
- **Data fetching:** Server Actions for mutations, `fetch` in server components for reads
- **State management:** React Query (TanStack Query) for server state, zustand for client state
- **Forms:** react-hook-form + zod validation
- **Component naming:** PascalCase, one component per file
- **Component structure:** `components/` for shared, `app/` for page-specific

---

## Phase tracking

### Phase 1 (MVP) — Months 1-4
Focus: End-to-end order flow with single supplier.
Services: All 5 core services at minimum functionality.
Frontend: Web storefront + basic admin.

### Phase 2 (Multi-supplier) — Months 5-8
Focus: Supplier self-service, automated compliance, mobile app.
New services: Review service, Notification service.
Key changes: Multi-supplier catalog, automated label generation.

### Phase 3 (Warehouse) — Months 9-14
Focus: US bonded warehouse, demand forecasting, subscriptions.
New services: Warehouse service, Analytics service.
Key changes: Two fulfillment paths (direct ship vs warehouse).

### Phase 4 (Growth) — Months 15+
Focus: ML recommendations, B2B channel, international expansion.
