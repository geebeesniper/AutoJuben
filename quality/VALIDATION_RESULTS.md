# v0.6.7 verification record

Code commit: [69f74ec](https://github.com/geebeesniper/AutoJuben/commit/69f74ec6a65aa1b7b724cf5ae9b389258b1be9e7).
CI: [48026352287](https://github.com/geebeesniper/AutoJuben/actions/runs/48026352287), completed/success.
Vercel Preview: [FFNC3ED7EHG7tQnSi43awDysWU9h](https://vercel.com/groundcmd/autojuben-saas/FFNC3ED7EHG7tQnSi43awDysWU9h), READY.

| Check | Observed result | Scope |
|---|---|---|
| CMM static quality | 496 PASS | Architecture/API/security/module/deploy checks |
| Legacy GraphQL mapping | 63 PASS | Existing contract; not all current fields |
| Protected SHA-256 | 11/11 PASS | Original v0.6.0 baseline unchanged |
| API tests | 59/59 PASS | Includes Ark protocol fixtures and Gemini discovery |
| Web tests | 2/2 PASS | Request epoch tests |
| TypeScript and Vite | PASS | Preview build completed |
| /healthz | HTTP 200 | Actual PostgreSQL SELECT 1, v0.6.7, mode demo |
| /app and /admin | HTTP 200 | HTML delivery only |
| /auth/me | HTTP 200 | Unauthenticated user:null |
| SQL 010 | applied | ark_video_settings RLS true, anon/authenticated SELECT false, video_jobs.video_provider default 151 |
| SQL 009 | previously applied | Gemini settings and usage RLS, credentials not configured |

Ark and Gemini unit tests use injected HTTP fixtures, not real provider credentials. No external billable generation was executed. Ark is not selected, global mock remains enabled. Actual model availability, account entitlement, balance, provider network and generation must be tested with real credentials. Ark list test does not establish model generation authorization.

Remaining: no verified admin/customer accounts, passwordless admin/guest draft flow pending, private storage/cron not configured, usage billing disabled, model tariffs and test-mode payment verification pending. Ark current scope 4–15s, 480p/720p, 9:16/16:9, text/image/image+audio; video editing/extension, durable result archive, full multichannel Gemini/image/storyboard features and REST/JSON new-operation exposure pending. Source release remains Preview only. APP_VERSION environment last observed 0.6.2; health uses source version. No production promotion. Historical reports preserved in Git history.
