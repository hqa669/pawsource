# ADR-002: Monorepo with Turborepo and pnpm

## Status
Accepted

## Context
PawSource has multiple services (5 in MVP, 10+ by Phase 3), shared packages (types, utils, db), and multiple frontend apps. We need to decide: monorepo or polyrepo?

## Decision
Use a monorepo managed by Turborepo with pnpm workspaces.

Structure: `packages/` for shared code, `services/` for backend microservices, `apps/` for frontend applications. Shared TypeScript types in `@pawsource/types` ensure all services agree on data shapes at compile time.

## Alternatives considered

**Polyrepo (one repo per service):** Maximum independence but loses compile-time type safety across services. Shared types require publishing to a private npm registry and versioning — massive overhead for a small team. AI coding tools lose context across repos.

**Nx:** More features than Turborepo (generators, dependency graph visualization) but heavier setup and steeper learning curve. Turborepo is simpler and sufficient for our scale.

**Lerna:** Legacy tool, effectively deprecated in favor of Turborepo/Nx.

## Consequences

**Easier:** Single `git clone` to get everything. Shared types enforce consistency at compile time. Atomic commits across services. AI tools (Cursor, Codex) can reference any file in the project.

**Harder:** CI times grow as codebase grows (mitigated by Turborepo caching). Must be disciplined about service boundaries — monorepo makes it easy to accidentally couple services.

## Phase
Phase 1 (MVP)
