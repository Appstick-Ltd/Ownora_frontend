# Ownora Web — Next.js App Router & TanStack Query

Next.js 15 (App Router) + React 19 + TypeScript + Tailwind CSS v4 + TanStack Query portal for **Ownora**.

## Quick Start

```bash
# Configure NEXT_PUBLIC_API_BASE_URL in .env
npm install
npm run dev
```

Build and typecheck for production:

```bash
npm run typecheck
npm run build
npm run start
```

## Routes

- `/` — Public Landing Page (`Home`, `Features`, `Capture Channels`, `Workflow`, `Estimator`, `Security`, `Pricing`, `FAQ`, `Download`)
- `/privacy-policy`, `/terms-condition`, `/license` — Public Legal Pages (with `/privacy` and `/terms` aliases)
- `/mc-portal/auth` — Admin Sign-In (`POST /api/auth/admin/login`)
- `/admin/dashboard` — Platform Analytics (`GET /api/admin/dashboard`)
- `/admin/purchases` — All Purchases (`GET /api/admin/purchases`)
- `/admin/assets` — All Assets (`GET /api/admin/assets`)
- `/admin/warranties` — Warranties & Coverage (`GET /api/admin/warranties`)
- `/admin/categories`, `/admin/brands`, `/admin/taxes` — Global Categories, Brands & VAT Presets
- `/admin/users` — Users, Details Drawer, Status Toggle & Assign Plan (`GET/PATCH /api/admin/users/*`)
- `/admin/referrals` — Referrals & Reward Settings
- `/admin/notifications` — Admin Inbox & Push Broadcasts
- `/admin/plans` — Subscription Plans CRUD (`POST/GET/PATCH/DELETE /api/admin/subscription-plans`)
- `/admin/subscriptions` — Subscription & Trial Activity (`GET /api/admin/subscriptions`)
- `/admin/settings` — Unified Admin Settings (Profile, Security, Referral Rules, Policy & License)
