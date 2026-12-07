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

- `/` — Public Landing Page (`Home`, `Features`, `How It Works`, `Subscriptions`, `Guides`, `Download`)
- `/privacy-policy`, `/terms-condition`, `/license` — Public Legal Pages (with `/privacy` and `/terms` aliases)
- `/mc-portal/auth` — Admin Sign-In (`POST /api/auth/admin/login`)
- `/admin/dashboard` — Platform Analytics (`GET /api/admin/dashboard`)
- `/admin/monitor` — Purchases, Assets & Warranties Monitor
- `/admin/users` — Users, Details Drawer, Status Toggle & Assign Plan (`GET/PATCH /api/admin/users/*`)
- `/admin/referrals` — Referrals & Reward Settings
- `/admin/notifications` — Admin Inbox & Push Broadcasts
- `/admin/plans` — Subscription Plans CRUD (`POST/GET/PATCH/DELETE /api/admin/subscription-plans`)
- `/admin/subscriptions` — Subscription & Trial Activity (`GET /api/admin/subscriptions`)
- `/admin/catalog` — Categories, Brands & VAT Presets
- `/admin/policy` — Policy, Terms & License Editor (`GET/PUT /api/admin/policy-license`)
