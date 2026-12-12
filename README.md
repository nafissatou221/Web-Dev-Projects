# LifeBalance

**Live app:** [lifebalance-nu.vercel.app](https://lifebalance-nu.vercel.app)


LifeBalance started as a small HTML/CSS/JavaScript project for keeping daily tasks and money in one place. This repository is the same app rebuilt with React on the front and a Node/Express API backed by MySQL.

The only addition is accounts. After logging in, tasks, transactions, currency and theme are saved in the database, so everything is still there on the next visit.

The original HTML/CSS/JS files are still at the root of this repository and can be seen on GitHub. They are kept as a reference and are not used by the deployed React app.

## Features

- **Dashboard** — today's tasks, progress bar, and a summary of income, expenses, balance and savings.
- **Tasks** — add a task, tick it off, reset the list.
- **Budget** — add income, expenses (with a category) and savings, see recent transactions, reset everything.
- **Settings** — choose XOF, EUR or USD, and switch between light and dark mode.
- **Login / logout** — register, sign in, sign out. Passwords are hashed, and each account only sees its own data.

Amounts are stored in XOF, as in the original version. EUR and USD are only conversions for display.

## Stack

| Part | Technology |
| --- | --- |
| Front-end | React, Vite, React Router |
| API | Node.js, Express |
| Database | MySQL, Sequelize ORM |
| Auth | bcryptjs for passwords, JSON Web Tokens for sessions |
| Hosting | Vercel for the front, Render for the API, TiDB Cloud for the database |

## Running locally

Requirements: Node.js 18+ and a MySQL database.

There are two `.env.example` files because the front and the API do not need the same values:

| Template | Used by | Contains |
| --- | --- | --- |
| `server/.env.example` | the API | database connection, JWT secret, `CLIENT_URL` |
| `client/.env.example` | React | only `VITE_API_URL` |

Each real `.env` file is ignored by Git because it holds local secrets (database password, JWT secret). The templates stay on GitHub so anyone can see which keys are needed. Start by copying the templates, then fill in the values:

```bash
cd server
npm install
copy .env.example .env
# edit .env: DB_HOST, DB_PORT, DB_NAME, DB_USER, DB_PASS, DB_SSL, JWT_SECRET
npm run dev
```

On macOS/Linux the copy command is `cp .env.example .env`.

In another terminal:

```bash
cd client
npm install
copy .env.example .env
# VITE_API_URL=http://localhost:5000/api
npm run dev
```

Then open `http://localhost:5173`. The API runs on `http://localhost:5000` and `GET /api/health` returns `{"status":"ok"}`.

To build the front-end for production:

```bash
cd client && npm run build
```

Render and Vercel do **not** read these `.env` files. Their variables are set in their own dashboards. Locally, `npm run dev` uses `node --watch` to restart the API on file changes.

## The API

All routes except register/login need `Authorization: Bearer <token>` and only return the signed-in user's data.

| Method | Route | Purpose |
| --- | --- | --- |
| POST | `/api/auth/register` | create an account |
| POST | `/api/auth/login` | sign in, get a token |
| POST | `/api/auth/logout` | sign out |
| GET | `/api/auth/me` | restore session and settings |
| GET / POST | `/api/tasks` | list / add tasks |
| PUT | `/api/tasks/:id` | tick or untick a task |
| DELETE | `/api/tasks` | clear the task list |
| GET | `/api/budget` | totals and transactions |
| POST | `/api/budget/income` / `/expense` / `/savings` | add a transaction |
| DELETE | `/api/budget` | clear the budget |
| GET / PUT | `/api/settings` | read / save currency and theme |

## How login works

Passwords are hashed with bcrypt before storage, and the hash is never sent back. On login, the API compares the password with the stored hash and returns a signed JWT containing the user id and role.

The React app keeps the token and sends it with every request. On refresh, `/auth/me` restores the user, the settings and the theme. On logout, the token is deleted. The `authenticate` middleware rejects invalid or expired tokens (401), and every query is filtered by the user id so one account cannot see another account's tasks or budget. An `authorize(...roles)` middleware is also available for future admin features.

## Deployment

The front-end is deployed on Vercel with root directory `client` and `VITE_API_URL` pointing to the Render API. The API is deployed on Render from `render.yaml`. The database is a free MySQL-compatible TiDB Cloud Starter instance with `DB_SSL=true`, port `4000` and `DB_SYNC_CONSTRAINTS=false`.

The app is live at [lifebalance-nu.vercel.app](https://lifebalance-nu.vercel.app). The full click-by-click steps are in `DEPLOY_STEPS.md`.

## Project layout

```
client/   React app (pages, auth context, styles, vercel.json)
server/   Express API (models, routes, middleware, env example)
index.html, tasks.html, budget.html, settings.html, app.js, style.css
          original static version, still on GitHub, not used in production
```

## Author

Marie Nafissatou Diouf
