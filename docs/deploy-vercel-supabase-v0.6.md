# Deploy v0.6.4 on Vercel + Supabase

## 0. Prerequisites

GitHub private repository, Vercel account, Supabase project, Node.js 22+, Stripe **test** account (later). No VPS, local Docker daemon or persistent Vercel worker is required.

## 1. Verify source locally (before upload)

```bash
npm install
npm run check:protected
npm run quality
npm run typecheck
npm test
npm run build:web
```

Commit generated `package-lock.json`, change CI from `npm install` to `npm ci` and repeat checks. Do not deploy paid production use with failed gates. v0.6.4 passed GitHub CI and Vercel Preview builds. Lockfile and independent review remain release blockers.

## 2. Supabase setup

- New project in https://supabase.com/dashboard, enable Email sign-in.
- SQL Editor: for a **new** DB execute `sql/001_initial.sql`, `002_launcher_port.sql`, `003_supabase_vercel.sql`, `004_customer_portal_payments.sql`, `005_api_quality.sql`, then `007_provider_api_routes.sql` (workspace-specific API paths) and **review/apply `008_enterprise_admin.sql`** (global editable provider base URL/routes, enterprise roles, customer help, monitoring). Apply the independently reviewed `006_script_storyboard.sql` as well (schema only, no storyboard API implied). The connected AutoJuben database has all eight scripts applied; do not rerun them. For an existing DB, back up first and apply **only the migrations that have not already been applied**; never rerun earlier migrations blindly.
- Storage: create private bucket `autojuben-media`.
- Connect → Transaction pooler: copy the real connection string (`:6543`) into `DATABASE_URL`; use URL-encoded password. Node `pg` uses no named prepared statements. Keep DB password server-side. Download the official root CA from Database Settings and paste the complete PEM in server-only `DATABASE_SSL_CA`; keep certificate verification enabled. Never use rejectUnauthorized=false.
- Auth → URL Configuration: set Site URL to the actual Vercel domain and allow `https://YOUR_DOMAIN/?auth=reset` callback.

## 3. GitHub + Vercel

- Push full root source to a private GitHub repository (exclude `.env`).
- Vercel → New Project → Import GitHub repo. Root directory `./`, Framework **Vite**. Build command `npm run quality && npm run typecheck && npm test && npm run build:web`, output `apps/web/dist`, Node 22.x. `vercel.json` retains `/graphql`, `/api/json`, `/api/v1/*`, auth, storage and Webhook routes.
- Enter environment variables from `.env.example`: `DATABASE_URL`, `DATABASE_SSL_CA`, `SUPABASE_URL`, `SUPABASE_PUBLISHABLE_KEY`, `SUPABASE_SECRET_KEY`, `VITE_SUPABASE_URL`, `VITE_SUPABASE_PUBLISHABLE_KEY`, `SUPABASE_STORAGE_BUCKET`, `PUBLIC_ORIGIN`, `PLATFORM_ADMIN_EMAILS`, `ENCRYPTION_KEY`, `CRON_SECRET`, `MOCK_VIDEO_PROVIDER=true` initially.
- Never add `VITE_` to secret variables. Generate unique secrets; do not commit or paste them into support tickets.

## 4. Smoke test

1. `GET https://YOUR_DOMAIN/healthz` returns JSON `ok: true`, `version: 0.6.4`.
2. `/app` register/login/reset password; `/admin` requires server-verified admin capability (root allowlist or active staff role). Legacy preview routes redirect to authenticated entries.
3. User History and Purchase History load with no error. User A cannot see User B's tenant projects or jobs (staging two-account test).
4. Settings → API Access: create read-only API Key; test REST and JSON examples; assert that unknown field and cross-tenant ID return 400/403; revoke and confirm 401.
5. GraphQL `POST /graphql` works; fragments or excessive nesting rejected.
6. Admin → API: metrics display GraphQL/REST/JSON traffic after a few requests.
7. Test private Storage upload and authorization. Studio blocks generation in mock mode; test job idempotency using authorized test fixtures or a supported test environment, not fake production records.
8. Test Stripe checkout and signed webhook **in test mode only**. Verify exactly one wallet grant per paid event and refund. Do not enable live payments until verified.

## 5. Video cron + Stripe

- Use `setup/supabase_cron.sql` with Vercel endpoint and CRON_SECRET (store secrets safely, e.g., Supabase Vault). Cron processes jobs in small bounded batches, not permanent in-memory background loops.
- Stripe webhook URL: `https://YOUR_DOMAIN/api/stripe`. Configure signing secret and exact event types from `docs/payment-security.md`. Stripe Customer Portal handles card editing; system does not store PAN/CVV.
- Admin → API Integration can edit the global Base URL (only trusted origins from `VIDEO_API_ALLOWED_ORIGINS`), five provider paths, auth header and encrypted default API Key. Workspace Settings overrides paths and secret independently. Editing global origins/routes is refused while there are in-flight/unknown video jobs.
- `MOCK_VIDEO_PROVIDER` stays a server environment setting because the frozen job worker must not silently change billing behavior at runtime; it is not an editable browser toggle.
- 151 video provider base URL currently HTTP: keep `MOCK_VIDEO_PROVIDER=true` and `ALLOW_INSECURE_VIDEO_HTTP=false` until vendor supports HTTPS and API credentials can be sent securely.

## 6. Operation + rollback

Use Vercel Preview for each PR, then promote only after CI and staging tests. For database migrations: snapshot first, review forward-only SQL, verify health, monitor 1h response error and payment ledger. Rollback frontend/API via Vercel previous deployment; do **not** roll back additive SQL destructively without a tested migration reversal. Key leaks: revoke API key / rotate secrets immediately.

## Current project state (last verified 2026-11-30)

PostgreSQL TLS connection and Preview health passed. Schema 001–008 applied. Required Auth credentials are configured but real Customer/Admin login is unverified; `PLATFORM_ADMIN_EMAILS` was not configured at last inspection. `APP_VERSION` environment value was still 0.6.2; synchronize it with the source before the next deployment. Private Storage bucket, cron scheduling, secure random secret provisioning/rotation review, Stripe test-mode and real upstream HTTPS remain acceptance items. Preview and Production are separate deployment targets but currently share the configured database; isolate staging before integration tests or test payments. Do not promote on HTTP 200 alone. See validation record.
