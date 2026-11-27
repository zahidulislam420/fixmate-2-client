# FixMate

FixMate is an on-demand device and home-appliance repair booking platform. Customers request repairs from approved technicians, track job progress, and pay online only after work is completed.

## Features

- Customer and technician registration with BetterAuth
- Role-protected customer, technician, and admin dashboards
- Service discovery with server-side search, filtering, sorting, and pagination
- Repair requests and an owner-enforced technician job-status pipeline
- Technician service management and admin role/service moderation
- ImgBB-hosted profile and service images
- Stripe Checkout for completed jobs, verified by signed webhooks and protected session checks
- Payment history, dashboard metrics, status charts, and responsive navigation

## Technology

- Client: Next.js App Router, React, TypeScript, Tailwind CSS
- API: Express, TypeScript, MongoDB/Mongoose
- Authentication: BetterAuth and short-lived JWTs for protected API requests
- Payments: Stripe Checkout (test mode)
- Image hosting: ImgBB

## Local setup

Requirements: Node.js, MongoDB, and (for payments) a Stripe test account and Stripe CLI.

### Client

From the client repository:

```powershell
Copy-Item .env.example .env.local
npm install
npm run dev
```

Set `MONGODB_URI`, `BETTER_AUTH_SECRET`, `BETTER_AUTH_URL`, and `NEXT_PUBLIC_APP_URL`. `JWT_SECRET` must match the value configured in the API server. Set the private `IMGBB_API_KEY` in `.env.local` to enable image uploads; it is read only by the authenticated Next.js upload endpoint.

### API server

From the sibling `fixmate-server` repository:

```powershell
Copy-Item .env.example .env
npm install
npm run dev
```

Configure `MONGODB_URI`, the same `JWT_SECRET` used by the client, `CLIENT_URL`, `STRIPE_SECRET_KEY`, and `STRIPE_WEBHOOK_SECRET`. `npm run seed` inserts sample approved services.

To receive local Stripe events, forward them to the API server:

```powershell
stripe listen --forward-to localhost:5000/api/payments/webhook
```

Use the webhook signing secret printed by Stripe CLI as `STRIPE_WEBHOOK_SECRET`. In Stripe test mode, use card `4242 4242 4242 4242`, any future expiry date, and any CVC.

## Initial admin account

Create a regular account through sign-up, then promote that account directly in the BetterAuth MongoDB `user` collection. For example, in `mongosh`:

```javascript
db.user.updateOne(
  { email: "admin@example.com" },
  { $set: { role: "admin" } }
)
```

Admin registration is intentionally unavailable through the public sign-up form. Do not store real passwords or API secrets in this repository.

## Project links and demo access

- Live site: Not deployed yet
- Client repository: https://github.com/zahidulislam420/fixmate-2-client
- Server repository: Not published; the server currently has no Git remote configured
- Admin / technician / customer demo credentials: Not provisioned

## Validation

```powershell
npm run lint
npm run build
```

The API server can be type-checked with `npm run build`.
