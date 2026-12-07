# LifeBalance: presentation script

A speaker script for presenting the app. Plan for about **8 minutes** including the demo. Text in quotes is what you say; lines starting with **Do** are what you click.

## Before you start (2 minutes)

- Run `npm run dev` and open http://localhost:3000 in a browser window.
- Sign out so you begin on the landing page.
- Have two windows ready: the app, and the repo (`README.md`, `legacy/`).
- Check the demo accounts work: Demo member and Demo admin on the sign-in page.
- Set the theme back to **Light** in Settings so the dark-mode switch is a surprise.

## 1. The problem (1 minute)

> "Most of us juggle two things every day: what we need to do, and what we can spend. They usually live in different apps. LifeBalance puts both on one screen, so you can plan your day and know your money."

Then:

> "This started as a static HTML and JavaScript project. Everything was stored in the browser, so your data lived on one laptop and anyone on that laptop could see it. We rebuilt it so it works for many people, each with a private account."

**Do:** show the landing page. Point at the headline and the three cards: Tasks, Budget, Balance.

## 2. Sign in (1 minute)

> "There is a real sign-in. Passwords are handled by Neon Auth, a managed Better Auth service, and the session sits in a secure cookie. For this demo I will use a one-click demo account."

**Do:** click **Sign in**, then **Demo member**.

> "Notice I cannot reach the dashboard without signing in. If I paste the dashboard link while signed out, I am sent back here."

## 3. Dashboard (1 minute)

> "The dashboard answers two questions at a glance. On the left, how much of today's list is done, shown as a ring. On the right, my latest money movements, and above, what came in, what went out, what I saved, and what is left."

**Do:** point at the ring, then the In / Out / Saved / Left strip.

## 4. Tasks (1 minute)

**Do:** open **Tasks**. Add "Prepare the demo". Tick it complete. Go back to **Dashboard**.

> "The ring updated. That task is saved in the database against my account, not in the browser."

## 5. Budget (1 minute)

**Do:** open **Budget**. Pick Type **Income**, enter 50000 and add it. Then pick **Expense**, enter 12000, set the category to "Food" and add it. Go to **Dashboard**.

> "Amounts are stored in West African francs. The totals and the history are written together, so they can never disagree."

## 6. Settings: currency and dark mode (1 minute)

**Do:** open **Settings**. Change currency to **EUR**, then switch Appearance to **Dark mode**.

> "The money converts for display only; the stored value never changes. And the theme switch is saved to my account, so it follows me to any device."

Wait for the circular reveal to finish, then open the Dashboard to show the text in dark mode.

## 7. Privacy and roles (1 minute)

**Do:** click **Sign out**. Click **Demo admin**.

> "Same app, different role. An admin has a badge in the top bar. Each person's tasks and money are separated in the database itself, with Postgres Row Level Security. Even if our code forgot a check, one user still could not read another user's rows."

## 8. How it is built (30 seconds)

> "Next.js and React for the screens and the API, TypeScript throughout, Tailwind for styling, Neon Postgres for data with Drizzle as the query layer, and Neon Auth for sign-in. Every request body is validated with Zod."

## Close (30 seconds)

> "We kept the spirit of the original: simple, calm, minimalistic. What changed underneath is that it is now safe, private and shared across devices. Thank you. Questions?"

---

## Likely questions and short answers

| Question | Answer |
|---|---|
| Where is the data stored? | In Neon Postgres, per user. The old version used browser `localStorage`. |
| How are passwords protected? | Neon Auth (Better Auth) handles them; the app never stores or sees raw passwords. The session is an httpOnly cookie. |
| Can one user see another's data? | No. The server uses the session's user id, and Postgres Row Level Security enforces it again at the database. |
| Why are amounts in XOF? | One stored currency avoids rounding drift. EUR and USD are converted only when displaying. |
| What does the admin role do now? | It is stored and shown as a badge. The guide library and admin panel were removed to keep the app focused. |
| Can it work offline? | No. Data lives on the server. |
| What would you add next? | Recurring tasks, budget categories with monthly limits, and charts. |

## If something goes wrong

- **A demo button fails:** use the email and password form with the credentials in the README, or create an account on the Create account page.
- **Page looks stale:** hard refresh (Cmd+Shift+R).
- **No internet:** the app needs the database. Show screenshots, and walk through the script using the `legacy/` version, which runs offline.
