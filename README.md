# LifeBalance

A personal life-management app: a daily task tracker and a budget ledger in one place. This repository is the full rewrite of the original static HTML/JavaScript app (preserved in [`legacy/`](./legacy)) into a multi-user, authenticated, full-stack application.

Live app: [GitHub Pages (legacy version)](https://nafissatou221.github.io/Web-Dev-Projects/) — the new version is deployed on Vercel.

---

## 1. What the app does

| Area | Capability |
|---|---|
| **Dashboard** | Today's tasks with a completion progress bar, plus income / expenses / balance / savings summary |
| **Tasks** | Create tasks, tick them complete, reset the list — persisted per user |
| **Budget** | Record income, expenses (with category), and savings; browse recent transactions; reset |
| **Settings** | Choose display currency (XOF / EUR / USD) and light/dark theme |
| **Library** | Read premium guides. Access is controlled by licences (see [DRM](#6-drm-digital-rights-management)) |
| **Admin** | Publish premium content, grant/revoke licences, review the access audit log |

The original app stored everything in browser `localStorage`. The rewrite moves all state into Postgres so that data is private per account, durable, and server-authoritative.

---

## 2. Tech stack

| Layer | Choice | Why |
|---|---|---|
| Frontend | **Next.js 16** (App Router), **React 19**, **TypeScript** | One framework for UI + server code; no separate SPA/API split |
| Styling | **Tailwind CSS 4** | Utility-first styling with a small design system |
| Backend | **Next.js Route Handlers** on the **Node.js runtime** | The "Node backend" lives in `app/api/**/route.ts`; no extra server to operate |
| Database | **Neon Postgres** (Lakebase serverless) | Scale-to-zero Postgres with database branching for preview deploys |
| Data access | **Drizzle ORM** + `@neondatabase/serverless` | Typed queries over Neon's HTTP driver |
| Authentication | **Neon Auth** (Managed Better Auth) via `@neon/auth` | Hosted identity in the `neon_auth` schema; users, sessions and OAuth branch with the data |
| Authorization | Custom RBAC layer (`lib/auth/rbac.ts`) + Postgres **Row Level Security** | Roles and per-user row isolation, enforced twice |
| DRM | Entitlement service + HMAC-signed short-lived content tokens (`lib/drm/*`) | Server-side control of premium content use |
| Hosting | **Vercel** | Native Next.js deploys; preview deployments use their own Neon branch |
| Source control | Git + GitHub (`nafissatou221/Web-Dev-Projects`) | Every milestone is committed and pushed |

---

## 3. High-level architecture

```text
Browser (React Server Components + Client Components)
        │  cookies: session
        ▼
Next.js on Vercel
   ├── proxy.ts            → auth.middleware(): session check, redirect to /auth/sign-in
   ├── app/**/page.tsx     → Server Components read session + data directly
   └── app/api/**/route.ts → Node.js API handlers (JSON)
            │
            ├── lib/auth/server.ts   → auth.getSession() → { user.id, user.email }
            ├── lib/auth/rbac.ts     → requireRole('admin' | 'member')
            ├── lib/drm/entitlements.ts → hasEntitlement(userId, contentId)
            ├── lib/drm/tokens.ts    → sign/verify short-lived HMAC content token
            └── lib/db/client.ts + schema.ts → Drizzle → Neon HTTP driver
                                                    │
                                                    ▼
                                          Neon Postgres (production branch)
                                     ┌─────────────────────────────────────┐
                                     │ neon_auth.*   users, sessions, acct │
                                     │ public.user_profiles  role, prefs   │
                                     │ public.tasks                        │
                                     │ public.transactions                 │
                                     │ public.premium_content              │
                                     │ public.entitlements                 │
                                     │ public.access_logs                  │
                                     └─────────────────────────────────────┘
```

---

## 4. Low-level architecture / request lifecycle

1. **Session resolution.** `proxy.ts` calls `auth.middleware()` on every matched request. Unauthenticated requests to protected routes are redirected to `/auth/sign-in`. Public routes are `/`, `/auth/*`, and the auth API catch-all.
2. **Identity.** `auth.getSession()` returns the Better Auth session. The authoritative user id is `session.user.id` — it is **never** read from request bodies or query strings.
3. **Authorization (RBAC).** `requireRole(role)` compares the role stored in `public.user_profiles`:
   - `member` — full CRUD over their own tasks/transactions/settings; may read *entitled* premium content.
   - `admin` — everything a member can do, plus content publishing, licence grants/revokes, and audit-log reading.
4. **Tenant isolation.** Every Drizzle query filters on `user_id = session.user.id`. On top of that, Postgres RLS policies on `tasks`, `transactions`, `entitlements` and `access_logs` use `current_setting('app.user_id')`, so a bug in application code cannot leak another user's rows.
5. **Write path.** Route handler → Zod-style validation → transaction → update the aggregate totals on `user_profiles` (`income`, `expenses`, `savings`) and append a row to `transactions`, so totals and history cannot drift apart.
6. **Money.** All amounts are stored as integer XOF in the database (`amount_xof`). Conversion to FCFA/EUR/USD happens only at the presentation boundary with a single shared rate table (`lib/money.ts`), fixing the hard-coded per-page conversions of the legacy app.
7. **Read path.** Pages are Server Components that call the data layer directly; client components only handle forms and optimistic UI, then call the API routes.

### Database schema (abridged)

```sql
neon_auth.user                    -- managed by Neon Auth
neon_auth.session                 -- managed by Neon Auth

public.user_profiles (
  user_id text PRIMARY KEY REFERENCES neon_auth.user(id) ON DELETE CASCADE,
  role text NOT NULL DEFAULT 'member' CHECK (role IN ('member','admin')),
  currency text NOT NULL DEFAULT 'XOF',
  theme text NOT NULL DEFAULT 'light',
  income_xof bigint NOT NULL DEFAULT 0,
  expenses_xof bigint NOT NULL DEFAULT 0,
  savings_xof bigint NOT NULL DEFAULT 0,
  created_at timestamptz NOT NULL DEFAULT now()
);

public.tasks (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id text NOT NULL REFERENCES public.user_profiles(user_id),
  text text NOT NULL,
  completed boolean NOT NULL DEFAULT false,
  created_at timestamptz NOT NULL DEFAULT now()
);

public.transactions (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id text NOT NULL REFERENCES public.user_profiles(user_id),
  kind text NOT NULL CHECK (kind IN ('income','expense','savings')),
  category text,
  amount_xof bigint NOT NULL CHECK (amount_xof > 0),
  created_at timestamptz NOT NULL DEFAULT now()
);

public.premium_content (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  slug text UNIQUE NOT NULL,
  title text NOT NULL,
  body text NOT NULL,
  published boolean NOT NULL DEFAULT false,
  created_at timestamptz NOT NULL DEFAULT now()
);

public.entitlements (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id text NOT NULL REFERENCES public.user_profiles(user_id),
  content_id uuid REFERENCES public.premium_content(id),   -- null = all content
  expires_at timestamptz,                                   -- null = no expiry
  granted_by text REFERENCES public.user_profiles(user_id),
  created_at timestamptz NOT NULL DEFAULT now()
);

public.access_logs (
  id bigserial PRIMARY KEY,
  user_id text NOT NULL,
  content_id uuid NOT NULL,
  decision text NOT NULL CHECK (decision IN ('allow','deny')),
  reason text NOT NULL,
  token_id uuid NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now()
);
```

---

## 5. Authentication vs authorization

These are deliberately separate:

- **Authentication** answers *"who are you?"* — Neon Auth handles sign-up, sign-in with email/password (optionally Google/GitHub OAuth), sessions, password reset and email verification. The session is an httpOnly, signed cookie; the browser never holds a raw JWT.
- **Authorization** answers *"what may you do?"* — the RBAC layer and RLS decide whether that identity can read/write a specific row or call a specific API. Being logged in does **not** grant access to premium content, and being a member does **not** grant access to admin routes.

---

## 6. DRM (Digital Rights Management)

**Definition.** Digital Rights Management is the set of technical controls that govern *how a digital asset may be used after it is delivered* — who may open it, for how long, and under what conditions. It is not the same as authentication (identifying the user) and not the same as encryption at rest (protecting stored bytes). In this app, DRM applies to **premium guides**.

The implementation has five parts:

1. **Entitlement gating.** Every request for premium content checks `public.entitlements` for an unexpired record matching the user and the content id (or a wildcard record where `content_id IS NULL`). Admins grant or revoke these licences.
2. **No public asset URLs.** Content bodies live in Postgres and are served only through `GET /api/content/[id]`. There is no directly downloadable file or public object-storage URL to copy.
3. **Short-lived signed tokens.** A successful entitlement check issues an HMAC-SHA256 token containing `{ userId, contentId, expiresAt, nonce }`, valid for ~5 minutes. The token is bound to the session user and is verified on every content request. Revoking a licence therefore takes effect at the next token refresh, not after a long-lived JWT expires.
4. **Audit trail.** Every allow/deny decision is appended to `public.access_logs` with the user, content, reason and token id. Admins can see who tried to access what, and when.
5. **Soft client controls.** The reader disables copy/print and adds a per-user watermark. These are deterrents, not security boundaries — the real enforcement is server-side in steps 1–4.

Threat model: this stops casual sharing and direct URL access, and makes abuse attributable. It cannot stop a user from photographing their own screen.

---

## 7. Repository layout

```text
app/
  (auth)/auth/sign-in/…       sign-in and sign-up pages + server actions
  (app)/dashboard/…           protected app shell (tasks, budget, settings, library, admin)
  api/auth/[...path]/route.ts Managed Better Auth proxy
  api/tasks/route.ts          task CRUD
  api/transactions/route.ts   income / expense / savings entries
  api/settings/route.ts       currency and theme
  api/content/[id]/route.ts   DRM-gated premium content
  api/admin/…                 licence and content management
  proxy.ts                    session middleware (Next.js 16)
lib/
  auth/server.ts              createNeonAuth instance
  auth/client.ts              browser auth client
  auth/rbac.ts                role guards
  db/client.ts, db/schema.ts  Drizzle client and schema
  drm/entitlements.ts         licence checks
  drm/tokens.ts               HMAC token issue/verify
  money.ts                    XOF/EUR/USD conversion and formatting
legacy/                       original static HTML/CSS/JS version
```

---

## 8. Local setup

```bash
npm install
cp .env.example .env.local      # fill in Neon URLs and secrets
npm run dev                     # http://localhost:3000
```

Required environment variables:

| Variable | Purpose |
|---|---|
| `DATABASE_URL` | Neon Postgres pooled connection string |
| `NEON_AUTH_BASE_URL` | Managed Better Auth URL from the Neon console |
| `NEON_AUTH_COOKIE_SECRET` | ≥32-character HMAC secret for session cookies |
| `DRM_TOKEN_SECRET` | ≥32-character secret for content access tokens |

Schema is applied with `npx drizzle-kit push` (development) or tracked migrations (production).

---

## 9. Deployment

- Production Neon branch → `DATABASE_URL` and `NEON_AUTH_BASE_URL` set as Vercel environment variables.
- Each Vercel preview deploy can use a dedicated Neon branch, so auth and data are isolated per preview.
- Push to `main` triggers a Vercel production deployment.

---

## 10. Original project

LifeBalance was originally created by **Marie Nafissatou Diouf** as a static HTML/CSS/JavaScript app using browser `localStorage`. Those source files are kept under [`legacy/`](./legacy) for reference.
