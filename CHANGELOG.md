# Changelog

## v0.6.3 — architecture refactoring candidate

- Project domain uses segregated persistence ports and injected authorization/audit, with one PostgreSQL implementation. Organization creation SQL moved to repository. Existing API fields, role rules and database schema preserved.
- Admin monolith split into nine feature components with a shared helper module and a small composition router. Original feature bodies moved, not duplicated.
- Added project permission/validation/behavior tests and architecture gates; CI also runs on fix branches. Pending independent review and full integration verification.

## v0.6.2 — database-backed entry candidate

- Old preview URLs redirect to the existing authenticated Customer/Admin entry points; sample-only components remain archived in source and are not mounted by the live app.
- Distinguish database health from video provider mock status. Existing GraphQL / REST / JSON services and permission checks retained.
- Existing storyboard migration 006 applied to the empty AutoJuben database; seven new tables have RLS, but storyboard feature APIs and UI still require implementation.
- No production promotion until auth, authorization and regression gates pass.

## v0.6.1 — database integration candidate

- Repairs enterprise migration 008 syntax in place (prior commit 9bcc6fc).
- Uses a configured Supabase root CA in the existing PostgreSQL pool, retaining strict TLS verification.
- No frozen core files changed by this commit. Release pending preview health, authorization and regression checks.

## v0.6.0 — MVC + API Contracts + Quality Engineering

- Adds RESTful `/api/v1` and JSON command `/api/json` surfaces; existing GraphQL retained.
- Adds tenant-bound, hashed API Keys and revocation/expiry/read-write scopes with one-minute per-key rate limit.
- Adds schema-first input validation shared by REST/JSON and GraphQL depth/field count guard.
- Adds API metric storage and admin screen for volume, error rate, P95/average latency.
- Adds migration 005 (no destructive changes), OpenAPI description, CI, protected baseline, review templates and quantified quality goals.
- Preserves core Stripe transactions, video job idempotency and previously implemented launcher functions; their production integration still requires testing.

## v0.5.0 — MVC baseline

See `docs/mvc-architecture-v0.5.0.md` for the prior refactor and migration limits.
