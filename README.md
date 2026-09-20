# ☕ Golden Bean Café — Full-Stack Coffee Shop

A complete coffee shop website with a production-quality REST API.

- **Backend** — Node.js + Express, Prisma ORM (PostgreSQL for production, SQLite for local dev), Zod input validation, layered architecture (routes → controllers → services → db).
- **Frontend** — Plain HTML/CSS/JS with a Canvas coffee-bean animation, live menu fetched from the API, and a working contact form.

```
├── backend/            Express REST API + Prisma schemas + seed
│   ├── prisma/
│   │   ├── schema.prisma        PostgreSQL schema (production)
│   │   ├── sqlite/schema.prisma SQLite schema (local dev/testing)
│   │   └── seed.js              Sample categories + 17 products
│   └── src/
│       ├── config/    env.js (single config source)
│       ├── db/        prisma client singleton
│       ├── routes/    menu, orders, contact
│       ├── controllers/
│       ├── services/  business logic (transaction, Decimal totals…)
│       ├── validators/ Zod schemas
│       ├── middleware/ validation, admin auth, 404, error handler
│       └── utils/     ApiError, asyncHandler
├── frontend/           index · menu · about · contact (static site)
├── docs/database.md    Schema design, decisions and DB setup
└── docker-compose.yml  PostgreSQL 16 for production-like setups
```

---

## 1. Install dependencies

```bash
cd backend
npm install
```

This runs the default `postinstall`? No — run the Prisma generation step
for the schema you intend to use:

```bash
# production (PostgreSQL):
npm run db:generate

# local dev (SQLite):
npx prisma generate --schema prisma/sqlite/schema.prisma
```

> The two providers generate different Prisma clients. Regenerate after
> switching between SQLite and PostgreSQL.

## 2. Configure environment

```bash
cd backend
cp .env.example .env
```

- **SQLite (local dev):** in `.env`, comment out the PostgreSQL `DATABASE_URL`
  and uncomment `DATABASE_URL=file:./dev.db`.
- **PostgreSQL (production):** keep `DATABASE_URL` pointing at your Postgres
  (the value in `.env.example` matches `docker-compose.yml`), and set a strong
  `ADMIN_API_KEY`.

## 3. Create the database schema + seed data

```bash
# SQLite (local):
npm run db:migrate:local   # prisma migrate dev --schema prisma/sqlite/schema.prisma
npm run db:seed:local      # prisma db seed  --schema prisma/sqlite/schema.prisma

# PostgreSQL:
docker compose up -d db    # start Postgres from the project root
cd backend
npm run db:migrate:dev
npm run db:seed
```

## 4. Run

```bash
cd backend
npm run dev        # nodemon — reloads on change
# or
npm start          # plain node
```

Open **http://localhost:3000** — the backend serves the frontend too.

Manual dev servers (optional): `npx serve frontend -l 3001` also works,
since the API enables CORS.

## 5. API reference

All responses: `{ success: boolean, data?: … }`. Errors: `{ success: false, error: { message, details? } }`.

| Method | Route             | Auth | Description                                                                                       |
| ------ | ----------------- | ---- | ------------------------------------------------------------------------------------------------- |
| GET    | `/api/menu`       | —    | List products. Query: `?category=<slug\|name\|id>` and `?available=false` (show unavailable too). |
| GET    | `/api/menu/:id`   | —    | Single product.                                                                                   |
| POST   | `/api/menu`       | 🔑   | Create product.                                                                                   |
| PUT    | `/api/menu/:id`   | 🔑   | Update product (partial allowed).                                                                 |
| DELETE | `/api/menu/:id`   | 🔑   | Delete product (order history preserved).                                                         |
| POST   | `/api/orders`     | —    | Create an order.                                                                                  |
| GET    | `/api/orders/:id` | —    | Order with line items.                                                                            |
| POST   | `/api/contact`    | —    | Contact form submission.                                                                          |

🔑 Admin routes require the header `x-admin-key: <ADMIN_API_KEY from .env>`.

### Examples

```bash
# List espresso drinks
curl http://localhost:3000/api/menu?category=espresso-drinks

# Create an order
curl -X POST http://localhost:3000/api/orders \
  -H "Content-Type: application/json" \
  -d '{"customerName":"Ada","items":[{"productId":"<uuid>","quantity":2}]}'

# Contact form
curl -X POST http://localhost:3000/api/contact \
  -H "Content-Type: application/json" \
  -d '{"name":"Ada","email":"ada@example.com","message":"Do you do wedding catering?"}'

# Admin: add a product
curl -X POST http://localhost:3000/api/menu \
  -H "Content-Type: application/json" -H "x-admin-key: your-key" \
  -d '{"name":"Cortado","price":3.90,"categoryId":"<category-uuid>"}'
```

## 6. Useful scripts (backend)

| Script                                  | What it does                                                                       |
| --------------------------------------- | ---------------------------------------------------------------------------------- |
| `npm run db:migrate:dev`                | Create/apply Postgres migrations                                                   |
| `npm run db:migrate:local`              | Create/apply SQLite migrations                                                     |
| `npm run db:seed` / `db:seed:local`     | Seed categories + products                                                         |
| `npm run db:studio` / `db:studio:local` | Browse the DB in Prisma Studio                                                     |
| `npm run dev`                           | Run with auto-reload                                                               |
| `npm run lint` / `lint:fix`             | ESLint (fix with `lint:fix`)                                                       |
| `npm run format` / `format:check`       | Prettier (check with `format:check`)                                               |
| `npm test`                              | Vitest + Supertest API test suite (uses its own `test.db`, never touches dev data) |

## 7. Database design

The schema is the heart of this project — see **[docs/database.md](docs/database.md)** for
the ERD, and the rationale for money-as-`DECIMAL`, snapshot pricing in
`order_items`, `ON DELETE` semantics, UUIDs, indexes and integrity rules
(`CHECK` constraints + app-layer validation).

Quick summary:

```
categories 1──* products
products   1──* order_items        price = unit-price snapshot
orders     1──* order_items        total_price denormalised at creation
contact_messages (standalone)
```

---

## Troubleshooting

- **`Prisma client not generated`** — run the generate command for your schema (step 1).
- **Port 3000 busy** — change `PORT` in `backend/.env`.
- **Switched DB and Prisma complains about drift** — regenerate the client for the
  schema you're using; each provider keeps its own `migrations/` folder.
