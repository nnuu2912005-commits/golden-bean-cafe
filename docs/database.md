# Database Design — Coffee Shop

Source of truth: `backend/prisma/schema.prisma` (PostgreSQL).
Local dev variant: `backend/prisma/sqlite/schema.prisma` (SQLite).
The SQLite schema lives in its own folder so its migrations stay separate from
the Postgres ones (`prisma/sqlite/migrations` vs `prisma/migrations`).

## Tables & relationships

```
categories 1 ──── * products
products   1 ──── * order_items
orders     1 ──── * order_items
contacts (standalone)
```

```
┌─────────────────────┐      ┌─────────────────────┐
│ categories          │      │ products            │
│─────────────────────│      │─────────────────────│
│ id            uuid PK│   1_n│ id            uuid PK│
│ name          text  UNIQUE│◄────│ name          text  │
│ slug          text  UNIQUE│      │ description   text? │
│ description   text? │      │ price         DECIMAL(10,2) │
│ created_at    time  │      │ image_url     text?  │
└─────────────────────┘      │ category_id   uuid FK → categories.id  (ON DELETE SET NULL)
                             │ is_available  boolean DEFAULT true
                             │ created_at / updated_at
                             └──────────┬──────────┘
                                        │ 1_n
                                        ▼
┌──────────────────────────────────────────────────────────┐
│ order_items                                              │
│──────────────────────────────────────────────────────────│
│ id          uuid PK                                      │
│ order_id    uuid FK → orders.id        (ON DELETE CASCADE)│
│ product_id  uuid FK → products.id ?    (ON DELETE SET NULL)│
│ quantity    int  (> 0)                                   │
│ price       DECIMAL(10,2)   ← unit-price SNAPSHOT at order time │
│ created_at  time                                         │
│ UNIQUE(order_id, product_id)                             │
└──────────────┬───────────────────────────────────────────┘
               │ 1_n
               ▼
┌─────────────────────┐      ┌──────────────────────────┐
│ orders             │      │ contact_messages         │
│─────────────────────│      │──────────────────────────│
│ id          uuid PK│      │ id          uuid PK       │
│ customer_name text  │      │ name        text         │
│ status      enum   │      │ email       text         │
│ total_price DECIMAL(10,2) │ message     text         │
│ created_at  time   │      │ created_at  time         │
└─────────────────────┘      └──────────────────────────┘
```

## Design decisions

| Decision                                           | Rationale                                                                                                                                                                    |
| -------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **UUID primary keys** (`@default(uuid())`)         | Collision-safe, no enumeration of record counts, works offline.                                                                                                              |
| **Money as `DECIMAL(10,2)`**                       | Floats are unacceptable for currency. No rounding drift.                                                                                                                     |
| **`order_items.price` is a snapshot**              | Historical receipts must not change when the menu price later changes.                                                                                                       |
| **`order_items.product_id` nullable (`SET NULL`)** | Deleting a product must not erase order history. The price + quantity snapshot keeps the record meaningful. Edit capabilities already flag "product unavailable" in the API. |
| **`orders.total_price` denormalised**              | Store the computed total at creation; list/GET queries avoid recalculating aggregates for every order. Kept in sync inside the transaction when an order is created.         |
| **Delete behaviour**                               | `orders → order_items` = `CASCADE` (an order owns its lines). `categories → products` and `products → order_items` = `SET NULL` (history preserved).                         |
| **`status` as Prisma enum (Postgres)**             | Invalid statuses rejected at the DB level. SQLite variant uses a String validated in the API layer.                                                                          |
| **Indexes**                                        | `products(category_id)`, `products(is_available)`, `products(name)`, `orders(status)`, `orders(created_at)`, `order_items(product_id)` — match the queries in the API.       |
| **UNIQUE(order_id, product_id)**                   | A product line appears at most once per order; quantity carries the count. Postgres allows multiple NULLs so "product removed" lines don't collide.                          |

## Data integrity rules enforced outside Prisma's schema language

Prisma has no `CHECK` constraint syntax, so these are added via migration SQL
(`backend/prisma/migrations/*/migration.sql`) **and** enforced in the API
validators before any write:

```sql
ALTER TABLE products     ADD CONSTRAINT products_price_check        CHECK (price >= 0);
ALTER TABLE order_items  ADD CONSTRAINT order_items_quantity_check  CHECK (quantity > 0);
ALTER TABLE order_items  ADD CONSTRAINT order_items_price_check     CHECK (price >= 0);
ALTER TABLE orders       ADD CONSTRAINT orders_total_price_check    CHECK (total_price >= 0);
```

Email addresses and lengths are validated in the API layer.

## Order status lifecycle

```
PENDING → CONFIRMED → PREPARING → READY → COMPLETED
    └─────────────── CANCELLED (any time, except COMPLETED)
```

## Setting up the database

### Option A — PostgreSQL (production / Docker)

```bash
docker compose up -d db                     # starts Postgres 16
cd backend
cp .env.example .env                        # DATABASE_URL=postgresql://coffee:coffee@localhost:5432/coffee_shop
npm run db:migrate                          # prisma migrate deploy
npm run db:seed                             # prisma db seed
```

### Option B — SQLite (local dev / tests, no Postgres needed)

```bash
cd backend
cp .env.example .env                        # DATABASE_URL="file:./dev.db"
npm run db:migrate:local                    # prisma migrate dev --schema prisma/schema.sqlite.prisma
npm run db:seed:local                       # prisma db seed --schema prisma/schema.sqlite.prisma
```
