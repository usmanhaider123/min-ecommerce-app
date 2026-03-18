# Realtime Commerce — Checkout + Order Tracking

A full-stack commerce experience with product browsing, cart management, checkout, and **realtime order tracking** via WebSockets. Built as a monorepo with Express (TypeScript), Next.js 15, React Native (Expo), and shared type-safe schemas.

---

## Architecture Overview

```
┌──────────────────────────────────────────────────────────────────────────┐
│                              MONOREPO                                    │
│                                                                          │
│  ┌────────────┐  ┌─────────────┐  ┌──────────────────┐  ┌────────────┐  │
│  │ packages/  │  │ apps/api    │  │ apps/web          │  │apps/mobile │  │
│  │ shared     │  │             │  │                   │  │            │  │
│  │            │  │ Express +   │  │ Next.js 15        │  │ React      │  │
│  │ • Types    │→→│ TypeScript  │←→│ App Router        │  │ Native     │  │
│  │ • Zod      │  │             │  │                   │←→│ (Expo)     │  │
│  │ • Constants│  │ • REST API  │  │ • TanStack Query  │  │            │  │
│  │            │  │ • Socket.IO │  │ • Redux Toolkit   │  │ • Expo     │  │
│  └────────────┘  │ • Prisma/   │  │ • Socket.IO       │  │   Router   │  │
│                  │   SQLite    │  │ • Tailwind CSS    │  │ • Redux    │  │
│                  │ • JWT Auth  │  └────────┬──────────┘  │ • Socket.IO│  │
│                  │ • Swagger   │           │              └─────┬──────┘  │
│                  └──────┬──────┘           │                    │         │
│                         │              HTTP + WS            HTTP + WS    │
│                         └──────────────────┴────────────────────┘        │
│                                        SQLite                            │
│                                  (apps/api/prisma/dev.db)                │
└──────────────────────────────────────────────────────────────────────────┘
```

---

## Repository Structure

```
/
├── packages/
│   └── shared/                 # Shared types, Zod schemas, constants
│       └── src/
│           ├── types.ts
│           ├── schemas.ts
│           └── constants.ts
│
├── apps/
│   ├── api/                    # Express + TypeScript backend
│   │   ├── prisma/
│   │   │   ├── schema.prisma
│   │   │   └── seed.ts
│   │   └── src/
│   │       ├── config/
│   │       ├── middleware/
│   │       ├── routes/
│   │       ├── controllers/
│   │       ├── services/
│   │       ├── socket/
│   │       ├── swagger/
│   │       └── index.ts
│   │
│   ├── web/                    # Next.js 15 frontend
│   │   └── src/
│   │       ├── app/
│   │       ├── components/
│   │       ├── hooks/
│   │       ├── lib/
│   │       └── store/
│   │
│   └── mobile/                 # React Native (Expo SDK 54)
│       ├── app/
│       │   ├── _layout.tsx
│       │   ├── auth/
│       │   ├── (tabs)/
│       │   ├── products/[id].tsx
│       │   ├── checkout.tsx
│       │   └── orders/[id].tsx
│       └── src/
│           ├── api/
│           ├── components/
│           ├── hooks/
│           ├── socket/
│           ├── store/
│           └── theme/
│
└── package.json
```

---

## Prerequisites

| Tool | Required version | Notes |
|------|-----------------|-------|
| **Node.js** | 18 – 22 LTS (recommended) | Node 25+ works but requires `--legacy-peer-deps` on install |
| **npm** | 9+ | Comes with Node — must support workspaces |
| **Expo Go** (mobile only) | **SDK 54** (app version 54.x) | [iOS App Store](https://apps.apple.com/app/expo-go/id982107779) · [Google Play](https://play.google.com/store/apps/details?id=host.exp.exponent) |

> **No database installation required.** The API uses SQLite — a single file created automatically on first migration.

---

## Setup

### 1. Clone & install

```bash
git clone <repo-url>
cd realtime-commerce
npm install --legacy-peer-deps
```

> `--legacy-peer-deps` is required because React Native packages declare peer dependencies that conflict with React 19. A `postinstall` script also runs automatically to create a Metro bundler symlink needed by the mobile app.

---

### 2. Environment files

**API** — copy the example (defaults work as-is for local dev):

```bash
cp apps/api/.env.example apps/api/.env
```

`apps/api/.env` contents:
```
DATABASE_URL="file:./dev.db"
JWT_SECRET="your-super-secret-jwt-key-change-me"
JWT_EXPIRES_IN="7d"
PORT=4000
CORS_ORIGIN="http://localhost:3000"
NODE_ENV="development"
```

**Web** — copy the example (defaults work as-is):

```bash
cp apps/web/.env.example apps/web/.env
```

`apps/web/.env` contents:
```
NEXT_PUBLIC_API_URL=http://localhost:4000
NEXT_PUBLIC_WS_URL=http://localhost:4000
```

**Mobile** — no `.env` file needed for development. The app auto-detects the API host from the Metro bundler connection at runtime, so it works on any network without manual configuration.

> Only create `apps/mobile/.env` if you need to point the app at a custom deployed API:
> ```bash
> cp apps/mobile/.env.example apps/mobile/.env
> # Then set EXPO_PUBLIC_API_URL=https://your-api.com
> ```

---

### 3. Database setup

Run from the repo root:

```bash
# Create tables — generates apps/api/prisma/dev.db
npm run db:migrate

# Seed demo data: 2 users + 15 products across 5 categories
npm run db:seed
```

---

### 4. Start the servers

Open **three terminals**:

```bash
# Terminal 1 — API server (port 4000)
npm run dev:api

# Terminal 2 — Web app (port 3000)
npm run dev:web

# Terminal 3 — Mobile Metro bundler
npm run dev:mobile
```

---

### 5. Access

| App | How to open |
|-----|------------|
| **Web** | http://localhost:3000 |
| **API** | http://localhost:4000 |
| **Swagger docs** | http://localhost:4000/api-docs |
| **Health check** | http://localhost:4000/health |
| **Mobile (physical device)** | Scan the QR code shown in Terminal 3 with Expo Go |
| **Mobile (iOS Simulator)** | Press `i` in Terminal 3 |
| **Mobile (Android Emulator)** | Press `a` in Terminal 3 |

> **Physical device:** Your phone and Mac must be on the **same Wi-Fi network**. The QR code encodes the correct local IP automatically — no manual IP configuration needed.

---

## Demo credentials

| Role | Email | Password |
|------|-------|----------|
| Customer | `customer@shop.com` | `password123` |
| Admin | `admin@shop.com` | `password123` |

---

## Demo walkthrough

### Browse & buy

1. Open http://localhost:3000 and sign in
2. Browse 15 products across 5 categories; try search and sort
3. Add items to cart → open the cart drawer → **Proceed to Checkout**
4. Fill in shipping details → **Place Order**

### Watch realtime order tracking

After placing an order you land on the tracking page. The order status advances automatically every ~8 seconds:

```
PLACED → PAID → PACKED → SHIPPED → DELIVERED
```

No page refresh needed — Socket.IO pushes each transition to both the web browser and mobile app in realtime.

### Admin

Log in as `admin@shop.com`, then use Swagger at http://localhost:4000/api-docs to:
- `POST /admin/products` — create a product
- `PATCH /admin/products/:id` — update a product
- `PATCH /admin/orders/:id/status` — manually advance an order status

---

## Environment variables reference

### API (`apps/api/.env`)

| Variable | Description | Default |
|----------|-------------|---------|
| `DATABASE_URL` | SQLite file path | `file:./dev.db` |
| `JWT_SECRET` | JWT signing key (min 16 chars) | *(required)* |
| `JWT_EXPIRES_IN` | Token lifetime | `7d` |
| `PORT` | Server port | `4000` |
| `CORS_ORIGIN` | Allowed origins (comma-separated) | `http://localhost:3000` |
| `NODE_ENV` | Environment | `development` |

### Web (`apps/web/.env`)

| Variable | Description | Default |
|----------|-------------|---------|
| `NEXT_PUBLIC_API_URL` | API base URL | `http://localhost:4000` |
| `NEXT_PUBLIC_WS_URL` | WebSocket URL | `http://localhost:4000` |

### Mobile (`apps/mobile/.env`) — optional

| Variable | Description | Default |
|----------|-------------|---------|
| `EXPO_PUBLIC_API_URL` | Override API URL (production/staging only) | Auto-detected from Metro host |
| `EXPO_PUBLIC_WS_URL` | Override WebSocket URL | Auto-detected from Metro host |

---

## Troubleshooting

### `npm install` fails with peer dependency errors
```bash
npm install --legacy-peer-deps
```

### API won't start: `process.env.DATABASE_URL is required`
`apps/api/.env` is missing. Create it:
```bash
cp apps/api/.env.example apps/api/.env
```

### API won't start: `@prisma/client did not initialize`
Generate the Prisma client:
```bash
npm run db:generate
```

### Web: white flash / auth buttons flicker on first load
Expected — Next.js SSR renders before the Redux store is hydrated from localStorage. Resolves instantly after mount.

### Mobile: `PluginError: Unable to resolve expo-router config plugin`
The Metro symlink is missing. Run from the repo root:
```bash
npm install --legacy-peer-deps
```
The `postinstall` script recreates the symlink automatically. Then restart Metro:
```bash
npm run dev:mobile -- --clear
```

### Mobile: blank white screen or `Invalid hook call` error
Clear the Metro cache:
```bash
npm run dev:mobile -- --clear
```

### Mobile: login / signup requests time out
- Confirm `npm run dev:api` is running
- Confirm your phone and Mac are on the same Wi-Fi network
- The API host is auto-detected from Metro — no `.env` changes needed

### Mobile: `Project is incompatible with this version of Expo Go`
This project requires **Expo Go SDK 54** (app version 54.x). Check your installed version in the Expo Go app settings and update if needed. Do not use SDK 52, 53, or 55+.

### Mobile: QR code not appearing
Metro runs interactively and shows the QR code in the terminal that runs `npm run dev:mobile`. If running in a non-interactive shell, open http://localhost:8081 in a browser on your phone instead.

---

## How realtime order tracking works

```
[API — order.service.ts]
  setTimeout → update DB → io.to("order:{id}").emit("order.status_updated")
        │
        ▼
[Web/Mobile — useSocket hook]
  socket.on("order.status_updated") → dispatch(setOrderUpdate(payload))
        │
        ▼
[Order detail page]
  useEffect watches lastOrderUpdate → queryClient.invalidateQueries()
        │
        ▼
[TanStack Query]
  re-fetches GET /orders/:id → UI re-renders with new status instantly
```

---

## Key design decisions

| Decision | Rationale |
|----------|-----------|
| **SQLite for local dev** | Zero-config — no Postgres or Docker required. Switch to PostgreSQL for production by changing `provider` in `schema.prisma` and updating `DATABASE_URL`. |
| **Shared types package** | Single source of truth for TypeScript interfaces and Zod schemas across API, web, and mobile. Schema changes propagate everywhere at compile time. |
| **In-process order simulation** | `setTimeout` chains simulate the order lifecycle without a job queue. Simulations don't survive server restarts. Use BullMQ + Redis in production. |
| **Optimistic stock check** | `updateMany` with `WHERE stock >= quantity` inside a transaction. Concurrent oversell throws 409 Conflict. |
| **JWT in SecureStore / localStorage** | Simple for a demo. Use HTTP-only cookies + CSRF protection in production. |
| **Dynamic mobile API URL** | The mobile app reads `Constants.expoConfig.hostUri` (set by Expo at runtime) to auto-derive the API host. No `.env` changes needed when switching networks. |

---

## Future improvements

- [x] React Native / Expo mobile app
- [ ] Product image uploads (S3/R2)
- [ ] Stripe payment integration
- [ ] Admin dashboard UI
- [ ] Email notifications (order confirmations)
- [ ] Rate limiting on auth endpoints
- [ ] Vitest unit tests + Playwright E2E
- [ ] GitHub Actions CI/CD
- [ ] Docker Compose for one-command setup
