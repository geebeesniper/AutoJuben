# AutoJuben v0.6.4 — current architecture

This is the current source ownership map; historical v0.3/v0.5 notes are not deployment instructions. The hosted target is Vercel Node.js 22 + Supabase PostgreSQL, Auth and private Storage. Cron and live provider integration are not yet accepted.

```mermaid
flowchart TD
  UI[React / TypeScript] --> API[GraphQL / REST / JSON]
  API --> C[Controllers]
  C --> S[Service use cases / authorization]
  S --> P[Repository ports]
  P --> R[PostgreSQL implementations]
  R --> DB[(Supabase PostgreSQL)]
  UI -->|One-object signed upload| ST[Private Storage]
  S --> AU[Supabase Auth]
  S --> ST
  W[Supabase Cron / Vercel worker] --> DB
  W --> V[Video provider]
  B[Stripe signed webhook] --> DB
```

## Single-owner module map

| Responsibility | Current source owner |
|---|---|
| App composition | `apps/web/src/App.tsx` |
| Navigation and role-to-screen mapping | `apps/web/src/app/navigation.tsx` |
| Session, capabilities, presence, platform health, workspace refresh | `apps/web/src/app/session.ts` |
| Request invalidation | `apps/web/src/app/request-epoch.ts` |
| Video task detail / reconciliation UI | `apps/web/src/components/JobDetails.tsx` |
| Admin composition | `apps/web/src/pages/Admin.tsx` |
| Nine admin screens and common helpers | `apps/web/src/pages/admin/` |
| API calls and DTOs | `apps/web/src/lib/api.ts` |
| API boundary | `apps/api/src/controllers/`, `graphql/`, `contracts/` |
| Projects | `services/project.service.ts`, `models/project.model.ts`, `repositories/core.repository.ts` |
| Customer support | `services/portal.service.ts`, `models/help.model.ts`, `repositories/portal.repository.ts` |
| Admin server | `services/admin.service.ts`, `repositories/admin.repository.ts` |
| PostgreSQL connection and transactions | `apps/api/src/db/pool.ts` |
| Auth, billing, worker and legacy API contract | Frozen files listed in `quality/PROTECTED_BASELINE.json` |

## OOP and SOLID rules

ProjectService takes ProjectReader/ProjectWriter, membership authorization and ProjectAudit as constructor dependencies. PostgresProjectRepository implements the persistence ports; old project CRUD export aliases have been removed. HelpDeskService takes HelpReader/HelpWriter; PostgresHelpRepository is the only customer support SQL implementation. Replies and thread status changes share one SQL statement. The remaining functional service modules have not all been converted to injected object designs. Do not add classes merely to wrap existing duplicate functions.

The frontend uses composition and hooks rather than forcing React into classes. RequestEpoch invalidates old responses when identity/workspace changes; displayed workspace state is keyed to the current user and organization. Admin, Portal, Studio, Settings, Launcher, Projects and Team load lazily. Sample-only components are retained for reference but are not mounted by the active app. Do not add duplicate routes, event handlers, SQL implementations or appended override styles.

## Security and persistence

- Auth uses Supabase email/password and hashed PostgreSQL sessions with HttpOnly, SameSite=Lax and Secure on HTTPS. Every tenant query must be authorized server-side; user-supplied IDs do not establish authority.
- RLS is enabled on 40 public tables (last verified 2026-11-30). Server-side privileged SQL still needs tenant predicates and service-layer permission checks. RLS alone is not proof of isolation.
- Database credentials and root CA are configured server-side; strict certificate validation remains on. Only Supabase public URL and publishable key are exposed to Vite.
- Platform roles are server-authorized. Customer messages are isolated from internal admin messages; privileged operations are audited.
- Storage design uses signed one-object uploads and verifies MIME/size/signature. Private bucket and live upload acceptance remain pending.
- Video worker uses leases and idempotency; ambiguous upstream submission remains submission_unknown pending manual reconciliation. Never retry an ambiguous billable POST blindly.
- Settings and operational records persist in PostgreSQL, media belongs in private Storage, not serverless local files.
- No permanent Vercel background process, Docker socket or Windows process management is supported.

## Database and release boundary

All original migrations 001–008 are applied to the connected project; 006 provides schema only, not an implemented episode/shot pipeline. Future schema changes must be forward-only, reviewed and independently tested. Do not rewrite applied migrations or rebaseline frozen modules without approval.

Known remaining architecture work: Admin server, Launcher, Provider, broader dependency inversion and type contracts; browser-based authenticated and two-tenant tests; lockfile; independent review. See [validation](../quality/VALIDATION_RESULTS.md), [change control](../quality/CHANGE_CONTROL.md) and [API contract](api-protocols.md).

## v0.6.6 Gemini

GeminiService uses GeminiRepository and TextRefinementProvider; PostgresGeminiRepository serializes quota reservation, persists encrypted config and usage metadata; GeminiProvider uses fixed Google HTTPS origin and header authentication. Dedicated GraphQL controller and schema; existing Admin API Integration mounts GeminiSettings for secrets-capable admins. Studio provides text-only refine and review. No customer prompt/response contents logged by Gemini usage table. Guest access and live-key acceptance pending.

## v0.6.7 Ark integration

ArkVideoProvider implements VideoGenerationProvider; existing client owns dispatch based on stored video_provider. ArkSettingsService and PostgresArkRepository own config, audit, connection-test timestamp and transaction-locked provider selection. Existing frozen worker unchanged. Gemini model list uses official paginated metadata endpoint; actual generateContent still must pass. Ark video URLs expire; durable archive is pending. Guest entry, private storage, cron and paid launch are not accepted.
