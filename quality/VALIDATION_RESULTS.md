# v0.6.4 verification record

Observed 2026-11-30 (America/Los_Angeles). This record describes **code candidate** `090aa6f4162de941d518ad3ebf4c911936d74942`, not a production release. Historical v0.6.0 results remain available in Git history.

- Source: https://github.com/geebeesniper/AutoJuben/commit/090aa6f4162de941d518ad3ebf4c911936d74942
- GitHub Actions: https://github.com/geebeesniper/AutoJuben/actions/runs/46553479153 — completed, success.
- Vercel: https://vercel.com/groundcmd/autojuben-saas/FLjfFpwB5cBni8xQ8T43kRgGA5UP — READY, Preview.

| Check | Observed result | Scope |
|---|---|---|
| Architecture/security/API/module/deploy gate | PASS 426 | Static source assertions, not 426 end-to-end tests |
| Legacy GraphQL field mapping | PASS 63 | Schema/controller/service mapping, not all current fields |
| Protected baseline | PASS 11/11 | SHA-256, original v0.6.0 baseline unchanged |
| TypeScript | PASS | API and web |
| API unit tests | PASS 51/51 | Including project and customer support behavior |
| Web unit tests | PASS 2/2 | RequestEpoch invalidation, not browser integration |
| Production frontend build | PASS | Vercel built Preview successfully |
| /healthz | HTTP 200 | Actual PostgreSQL SELECT 1, version 0.6.4, video mode demo |
| /auth/me (unauthenticated) | HTTP 200 | user:null, organizations:[] |
| /app and /admin | HTTP 200 | HTML entry delivery only; not authenticated UI test |
| Supabase schema | 40/40 tables RLS enabled | Last verified during v0.6.2, all 8 original scripts applied |
| SQL write/read/rollback | PASS | Earlier v0.6.2 direct DB rollback test; no application-level CRUD claim |
| Bundle size | 686.03 → 539.79 kB | Initial JS uncompressed, v0.6.3→v0.6.4 (~21.3% smaller); still >500 kB warning |

## Outstanding acceptance gates

- Real Customer and Admin login/reset, capability checks, real two-tenant read/write tests, persistent user/settings/project/support workflows.
- Private Storage bucket and signed upload tests, secure secret generation/rotation verification, Supabase Cron and queue polling, Stripe test-mode checkout/refunds and external video HTTPS integration. Keep live payments disabled and video mock enabled until acceptance.
- APP_VERSION environment was 0.6.2 at last inspection despite source v0.6.4. PLATFORM_ADMIN_EMAILS not configured. Verify secrets without recording values, reconcile version and redeploy. Preview and Production currently share DB configuration; isolate test data.
- Episode/shot API and pipeline missing despite schema 006. Admin server/Launcher/Provider refactoring, reproducible lockfile and independent code review remain incomplete.
- Production promotion, comprehensive browser regression, packaging/ZIP manifest and recovery test are **not verified**. No claim of CMMI appraisal.

Rollback candidate source: v0.6.3, commit 83cde0ac5210e4e4405dd76615715e421a062a55. v0.6.4 did not alter database schema; reverting application code must not reverse applied migrations.
