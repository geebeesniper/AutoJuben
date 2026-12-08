# Changelog

## v0.6.7 — official Ark video provider and Gemini model discovery

- Independent Ark settings, read-only connection test, official Bearer content generation and task polling, immutable provider routing on each job. Add SQL 010. Preserve 151 routes and frozen worker. Require usage billing and configured tariff for live Ark jobs.
- Gemini model discovery via paginated models.list with generateContent filtering. No actual generation until configured and explicitly enabled. No live credential acceptance yet.

## v0.6.6 — Gemini refinement

- Independent Gemini provider, injected service/repository, encrypted database settings, UTC daily global/account call reservations and token usage. New additive SQL 009, default disabled.
- Admin API Integration settings and real generateContent test; authenticated Studio prompt refinement with explicit review and apply. No automatic video submission. GraphQL operations only; protected REST/JSON allowlist unchanged. Guest flow and live key acceptance pending.

## v0.6.5 — browser tab branding

- Add a single SVG favicon matching the existing blue-purple clapperboard brand, shared by all web routes via the original HTML head.
- Add favicon presence/reference checks and synchronize source version markers. No business logic, authorization or database migration changes. Preview verification required.

## v0.6.4 — direct rewrite of existing modules

- Replace App session/workspace lifecycle with single-owner hooks and request-epoch protection; move navigation and job details without copying legacy implementation; lazy-load feature pages.
- Remove legacy project CRUD function aliases. Replace old customer support repository functions with injected HelpReader/HelpWriter implementation; move validation to the HelpDeskService in the existing service, keeping the same GraphQL/REST/JSON boundary. Reply and status change are atomic.
- Add authorization and stale-response tests. Frozen core and database schema unchanged. Preview release pending gates.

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
