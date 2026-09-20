import { describe, it, expect, beforeEach } from 'vitest';
import { api } from './helpers/api.js';
import { prisma } from '../src/db/prisma.js';
import { resetDb, seedFixture } from './helpers/db.js';

describe('GET /api/menu', () => {
  beforeEach(async () => {
    await resetDb();
    await seedFixture();
  });

  it('returns available products with their category', async () => {
    const res = await api.get('/api/menu').expect(200);

    expect(res.body.success).toBe(true);
    expect(res.body.count).toBe(2); // the unavailable product stays hidden
    expect(res.body.data).toHaveLength(2);

    for (const product of res.body.data) {
      expect(typeof product.price).toBe('number');
      expect(product.isAvailable).toBe(true);
      expect(product.category).toHaveProperty('slug');
      expect(product.category).toHaveProperty('name');
    }
  });

  it('filters by category slug', async () => {
    const res = await api.get('/api/menu?category=espresso-drinks').expect(200);

    expect(res.body.data).toHaveLength(1);
    expect(res.body.data[0].name).toBe('Cappuccino');
  });

  it('returns an empty list for an unknown category', async () => {
    const res = await api.get('/api/menu?category=nope').expect(200);
    expect(res.body.data).toHaveLength(0);
  });

  it('can include unavailable products via ?available=false', async () => {
    const res = await api.get('/api/menu?available=false').expect(200);
    expect(res.body.data).toHaveLength(3);
  });
});

describe('GET /api/menu/:id', () => {
  beforeEach(async () => {
    await resetDb();
    await seedFixture();
  });

  it('returns a single product', async () => {
    const availableProduct = await prisma.product.findFirst({ where: { name: 'Cappuccino' } });
    const res = await api.get(`/api/menu/${availableProduct.id}`).expect(200);

    expect(res.body.data.id).toBe(availableProduct.id);
    expect(res.body.data.name).toBe('Cappuccino');
    expect(res.body.data.price).toBe(4.2);
  });

  it('returns 404 for an unknown id', async () => {
    const res = await api.get('/api/menu/00000000-0000-4000-8000-000000000000').expect(404);
    expect(res.body.success).toBe(false);
  });

  it('returns 400 for a malformed id', async () => {
    const res = await api.get('/api/menu/not-a-uuid').expect(400);
    expect(res.body.error.message).toBe('Validation failed');
  });
});
