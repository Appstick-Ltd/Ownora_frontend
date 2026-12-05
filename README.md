# Ownora Web — Landing Page & Admin Console

Standalone React + TypeScript + Vite + Tailwind CSS portal for **Ownora**, ready to move into its own repository (`git init`).

## Quick Start

```bash
cp .env.example .env
npm install
npm run dev
```

Build for production:

```bash
npm run build
```

## Routes

- `/` — Public Landing Page (Features, Workflow, Pro Plans & Admin Portal entry)
- `/privacy`, `/terms`, `/license` — Public Legal Pages
- `/admin/login` — Admin Sign-In (`POST /api/auth/admin/login`)
- `/admin/dashboard` — Platform Analytics (`GET /api/admin/dashboard`)
- `/admin/users` — Users, Details Drawer, Status Toggle & Assign Plan (`GET/PATCH /api/admin/users/*`)
- `/admin/plans` — Subscription Plans CRUD (`POST/GET/PATCH/DELETE /api/admin/subscription-plans`)
- `/admin/subscriptions` — Billing & Trial Transactions (`GET /api/admin/subscriptions`)
- `/admin/policy` — Policy, Terms & License Editor (`GET/PUT /api/admin/policy-license`)

## Moving to a Separate Repo

Copy or move the entire `ownora-web/` folder anywhere on your system, then run:

```bash
git init
git add .
git commit -m "Initial Ownora landing page and admin console"
```
