import { describe, it, expect, beforeEach } from 'vitest';
import { api } from './helpers/api.js';
import { prisma } from '../src/db/prisma.js';
import { resetDb, seedFixture } from './helpers/db.js';

const ADMIN_KEY = 'test-admin-key-123';
const validProduct = {
  name: 'Cortado',
  price: 3.9,
  description: 'Espresso with a dash of warm milk.',
};

describe('Admin auth', () => {
  beforeEach(async () => {
    await resetDb();
    await seedFixture();
  });

  it('rejects POST /api/menu without an admin key', async () => {
    const res = await api.post('/api/menu').send(validProduct).expect(401);
    expect(res.body.error.message).toMatch(/admin.?key/i);
  });

  it('rejects POST /api/menu with a wrong admin key', async () => {
    const res = await api
      .post('/api/menu')
      .set('x-admin-key', 'wrong-key')
      .send(validProduct)
      .expect(401);
    expect(res.body.success).toBe(false);
  });
});

describe('Admin product CRUD', () => {
  beforeEach(async () => {
    await resetDb();
    await seedFixture();
  });

  it('creates a product with a valid key', async () => {
    const res = await api
      .post('/api/menu')
      .set('x-admin-key', ADMIN_KEY)
      .send(validProduct)
      .expect(201);

    expect(res.body.data.name).toBe('Cortado');
    expect(res.body.data.price).toBe(3.9);
    expect(res.body.data.isAvailable).toBe(true);
    expect(res.body.data.category).toBeNull();
  });

  it('rejects a product without a price', async () => {
    const res = await api
      .post('/api/menu')
      .set('x-admin-key', ADMIN_KEY)
      .send({ name: 'No Price' })
      .expect(400);
    expect(res.body.error.details.fieldErrors.price).toBeTruthy();
  });

  it('rejects unknown body fields', async () => {
    const res = await api
      .post('/api/menu')
      .set('x-admin-key', ADMIN_KEY)
      .send({ ...validProduct, hack: true })
      .expect(400);
    expect(res.body.error.message).toBe('Validation failed');
  });

  it('rejects a non-existent categoryId', async () => {
    const res = await api
      .post('/api/menu')
      .set('x-admin-key', ADMIN_KEY)
      .send({ ...validProduct, categoryId: '00000000-0000-4000-8000-000000000000' })
      .expect(400);
    expect(res.body.error.message).toMatch(/does not exist/);
  });

  it('partially updates an existing product', async () => {
    const availableProduct = await prisma.product.findFirst({ where: { name: 'Cappuccino' } });

    const res = await api
      .put(`/api/menu/${availableProduct.id}`)
      .set('x-admin-key', ADMIN_KEY)
      .send({ price: 5.0, isAvailable: false })
      .expect(200);

    expect(res.body.data.price).toBe(5.0);
    expect(res.body.data.isAvailable).toBe(false);
    expect(res.body.data.name).toBe('Cappuccino'); // untouched field preserved
  });

  it('returns 404 when updating an unknown product', async () => {
    const res = await api
      .put('/api/menu/00000000-0000-4000-8000-000000000000')
      .set('x-admin-key', ADMIN_KEY)
      .send({ price: 5.0 })
      .expect(404);
    expect(res.body.success).toBe(false);
  });

  it('deletes a product', async () => {
    const availableProduct = await prisma.product.findFirst({ where: { name: 'Cappuccino' } });

    await api.delete(`/api/menu/${availableProduct.id}`).set('x-admin-key', ADMIN_KEY).expect(200);

    const after = await api.get(`/api/menu/${availableProduct.id}`).expect(404);
    expect(after.body.success).toBe(false);
  });
});
