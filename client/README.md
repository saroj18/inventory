# StockFlow Client

Production-oriented React + TypeScript frontend for a 3-role Inventory & Order Management System.

## Stack

- React 19 + TypeScript + Vite
- Tailwind CSS v4 + shadcn-style UI primitives (Radix)
- React Router v7
- TanStack Query v5
- Axios with JWT access/refresh handling
- React Hook Form + Zod
- Recharts, Sonner, Lucide

## Setup

```bash
npm install
cp .env.example .env
npm run dev
```

If `npm install` hits memory pressure on Windows/low-memory environments:

```powershell
$env:NODE_OPTIONS="--max-old-space-size=1024 --max-semi-space-size=16"
npm install --no-audit --no-fund --loglevel=error
```

The TypeScript build may require more memory on this repository; if `tsc -b` exits with `StackOverflowException` or is killed, rerun with:

```powershell
$env:NODE_OPTIONS="--max-old-space-size=4096"
npm run build
```

## Environment

| Variable | Default | Description |
| --- | --- | --- |
| `VITE_API_URL` | `http://localhost:3000/api/v1` | Backend REST base URL |
| `VITE_APP_NAME` | `StockFlow` | App display name |

## Scripts

- `npm run dev` - start Vite dev server
- `npm run build` - typecheck + production build
- `npm run lint` - run oxlint
- `npm run preview` - preview production build

## Roles & Routes

| Role | Base | Key routes |
| --- | --- | --- |
| Admin | `/admin` | `dashboard`, `users`, `wholesalers`, `products`, `products/:id`, `orders`, `orders/:id`, `reports` |
| Wholesaler | `/wholesaler` | `dashboard`, `products`, `products/new`, `products/:id`, `products/:id/edit`, `inventory`, `customers`, `orders`, `orders/:id`, `reports` |
| Customer | `/customer` | `dashboard`, `products`, `products/:id`, `cart`, `checkout`, `orders`, `orders/:id`, `profile` |

Public routes: `/login`, `/register`, `/forgot-password`, `/reset-password`.

Guards: `ProtectedRoute` requires auth, `RoleRoute` enforces role, `GuestRoute` redirects authenticated users to their role home.

## API Contract (Assumed)

The frontend expects a separate REST backend. Responses are normalized through `src/lib/api.ts` and tolerate common envelope/list shapes.

### Envelope

```json
{
  "success": true,
  "message": "Optional message",
  "data": {},
  "meta": { "page": 1, "limit": 10, "total": 100, "totalPages": 10 }
}
```

### Auth

- `POST /auth/login` - `{ email, password }` → tokens + user
- `POST /auth/register` - registration payload → tokens/user
- `GET /auth/me` - current user
- `PATCH /auth/me` - profile update
- `POST /auth/logout`
- `POST /auth/refresh` - `{ refreshToken }` → new tokens
- `POST /auth/forgot-password`
- `POST /auth/reset-password`
- `POST /auth/change-password`

### Resources

- Users: `GET/POST /users`, `GET/PATCH/DELETE /users/:id`, `PATCH /users/:id/status`
- Products: `GET/POST /products`, `GET/PATCH/DELETE /products/:id`, `GET /products/categories`
- Inventory: `GET /inventory`, `GET /inventory/transactions`, `POST /inventory/:productId/add-stock`, `POST /inventory/:productId/reduce-stock`
- Customers: `GET /customers`, `GET /customers/:id`
- Orders: `GET /orders`, `POST /orders`, `GET /orders/:id`, `PATCH /orders/:id/status`, `POST /orders/:id/cancel`
- Addresses: `GET/POST /addresses`, `GET/PATCH/DELETE /addresses/:id`, `PATCH /addresses/:id/default`
- Reports: `GET /reports/admin/dashboard`, `GET /reports/admin`, `GET /reports/wholesaler/dashboard`, `GET /reports/wholesaler`

## Auth & Session

- Access/refresh tokens stored in `localStorage` (`stockflow.accessToken`, `stockflow.refreshToken`).
- Axios interceptor attaches bearer token, performs single-flight refresh on 401, retries original request, and emits `auth:session-expired` on refresh failure.
- Auth state is bootstrapped from stored token + `GET /auth/me`.

## Project Structure

```text
src/
  app/                # providers, router
  components/
    common/           # shared app components
    layout/           # dashboard shell, nav, header/sidebar
    ui/               # shadcn-style primitives
  features/           # role/domain modules (auth, admin, wholesaler, customer, products, orders, reports)
  hooks/              # TanStack Query hooks
  lib/                # api, axios, env, utils, query keys/client, constants
  services/           # REST service layer
  types/              # shared TypeScript contracts
```

## Notes

- No backend is included; data is fetched from the configured API.
- Route/role guards are UX protection; backend must enforce authorization.
- Order status transitions are constrained in UI per `ALLOWED_STATUS_TRANSITIONS`.


## Server API

The backend lives in `D:\inventory\server` (Express + Mongoose) and is expected at `http://localhost:3000/api/v1`. The client expects the endpoint groups implemented in the backend: auth, users, products, inventory, customers, orders, addresses, and reports.
