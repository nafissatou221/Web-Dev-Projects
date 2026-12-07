# LifeBalance

A personal life-management app: a daily task tracker and a budget ledger in one place. This repository is the rewrite of the original static HTML/JavaScript app (kept in [`legacy/`](./legacy)) into a multi-user, authenticated, full-stack application.

Original (legacy) version: [GitHub Pages](https://nafissatou221.github.io/Web-Dev-Projects/)

**Presenting this project?** Use the speaker script in [PRESENTATION.md](./PRESENTATION.md).

---

## 1. What the app does

| Area | Capability |
|---|---|
| **Landing** | One-screen page with Sign in / Create account |
| **Dashboard** | Today's tasks with a completion ring, plus income / expenses / saved / left summary |
| **Tasks** | Create tasks, tick them complete, reset the list, saved per user |
| **Budget** | Record income, expenses (with category) and savings; browse recent transactions; reset |
| **Settings** | Display currency (XOF / EUR / USD) and light/dark theme (switches with a circular reveal) |
| **Auth** | Email + password sign-up, sign-in and sign-out; member and admin roles |

The original app stored everything in browser `localStorage`. The rewrite moves all state into Postgres so data is private per account, durable and server-authoritative. The look follows the original: floralwhite background, taupe panels, rose headings.

### Demo accounts

The sign-in page has one-click demo accounts:

| Account | Email | Password |
|---|---|---|
| Demo member | `member@lifebalance.app` | `Demo1234!` |
| Demo admin | `admin@lifebalance.app` | `Admin1234!` |

They are real Neon Auth users. If they are missing in a fresh database, create them through the normal sign-up page with those credentials.

---

## 2. Tech stack

| Layer | Choice | Why |
|---|---|---|
| Frontend | **Next.js 16** (App Router), **React 19**, **TypeScript** | One framework for UI and server code |
| Styling | **Tailwind CSS 4** plus the original palette in `app/globals.css` | Small design system, same look as the original |
| Backend | **Next.js Route Handlers** (Node.js runtime) | The API lives in `app/api/**/route.ts`; no extra server |
| Database | **Neon Postgres** | Serverless Postgres with branching |
| Data access | **Drizzle ORM** + `@neondatabase/serverless` | Typed queries |
| Authentication | **Neon Auth** (managed Better Auth) via `@neon/auth` | Hosted identity, sessions in httpOnly cookies |
| Authorization | RBAC in `lib/auth/rbac.ts` + Postgres **Row Level Security** | Per-user data isolation enforced twice |
| Validation | **Zod** | Every API body is validated |

---

## 3. Architecture

```text
Browser (Server Components + Client Components)
        │  session cookie
        ▼
Next.js
   ├── proxy.ts            → auth.middleware(): redirects signed-out users to /auth/sign-in
   ├── app/**/page.tsx     → Server Components read session and data directly
   └── app/api/**/route.ts → JSON handlers (tasks, transactions, settings)
            │
            ├── lib/auth/server.ts → session → { user.id, email }
            ├── lib/auth/rbac.ts   → getIdentity / requireUser / requireAdmin
            └── lib/db/*           → Drizzle → withUser() sets app.user_id → Neon Postgres
```

### Request lifecycle

1. **Session.** `proxy.ts` checks the session on every request. Public routes are `/` and `/auth/*`; everything else redirects to sign-in.
2. **Identity.** The user id always comes from the session (`session.user.id`), never from a request body or query string.
3. **Authorization.** Roles live in `user_profiles.role` (`member` or `admin`). A profile row is created automatically on first sign-in or sign-up.
4. **Tenant isolation.** Queries run inside `withUser()`, which sets `app.user_id` for the transaction. RLS policies in [`db/policies.sql`](./db/policies.sql) then restrict `tasks`, `transactions` and `user_profiles` to the owner's rows, so a missing filter in application code still cannot leak data.
5. **Writes.** Route handler → Zod validation → transaction that appends the row and updates the profile totals together, so totals and history cannot drift.
6. **Money.** Amounts are stored as integer XOF. Conversion to EUR/USD happens only when displaying, using one rate table in `lib/money.ts`.

### Database (abridged)

```text
neon_auth.user            managed by Neon Auth
public.user_profiles      user_id, role, currency, theme, income_xof, expenses_xof, savings_xof
public.tasks              id, user_id, text, completed, created_at
public.transactions       id, user_id, kind (income|expense|savings), category, amount_xof, created_at
```

`premium_content`, `entitlements` and `access_logs` still exist in the schema from an earlier library feature. The app no longer uses them.

### Authentication vs authorization

- **Authentication** answers "who are you?": Neon Auth handles sign-up, sign-in and sessions.
- **Authorization** answers "what may you do?": RBAC and RLS decide which rows you can read or write. Being signed in only gives access to your own data.

---

## 4. Repository layout

```text
app/
  page.tsx                    one-screen landing page
  landing.css                 landing and auth styling
  auth/sign-in, sign-up/      pages and server actions (incl. demo sign-in)
  (app)/dashboard, tasks, budget, settings/   protected pages
  api/auth/[...path]/         Neon Auth proxy
  api/tasks, transactions, settings/          JSON API
components/                   sidebar, task and budget managers, theme provider, auth form
lib/
  auth/                       server/client auth, RBAC
  db/                         Drizzle client, schema, withUser()
  demo.ts                     demo account definitions
  money.ts, validation.ts     currency conversion, Zod schemas
db/policies.sql               Row Level Security
legacy/                       original static HTML/CSS/JS version
```

---

## 5. Local setup

```bash
npm install
cp .env.example .env.local      # fill in the three values below
npm run dev                     # http://localhost:3000
```

| Variable | Purpose |
|---|---|
| `DATABASE_URL` | Neon Postgres pooled connection string |
| `NEON_AUTH_BASE_URL` | Managed Better Auth URL from the Neon console |
| `NEON_AUTH_COOKIE_SECRET` | Secret of at least 32 characters for session cookies |

Apply the schema with `npx drizzle-kit push`, then run `db/policies.sql` against the database.

Other scripts: `npm run build`, `npm run start`, `npm run lint`.

---

## 6. Deployment

Deploy on Vercel with the three environment variables above. Each preview deploy can use its own Neon branch so auth and data stay isolated.

---

## 7. Original project

LifeBalance was originally created by **Marie Nafissatou Diouf** as a static HTML/CSS/JavaScript app using browser `localStorage`. Those files are kept under [`legacy/`](./legacy).
