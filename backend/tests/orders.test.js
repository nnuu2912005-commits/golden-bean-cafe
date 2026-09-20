import { describe, it, expect, beforeEach } from 'vitest';
import { api } from './helpers/api.js';
import { prisma } from '../src/db/prisma.js';
import { resetDb, seedFixture } from './helpers/db.js';

describe('POST /api/orders', () => {
  beforeEach(async () => {
    await resetDb();
    await seedFixture();
  });

  it('creates an order and computes the total', async () => {
    const availableProduct = await prisma.product.findFirst({
      where: { name: 'Cappuccino' },
    });

    const res = await api
      .post('/api/orders')
      .send({ customerName: 'Ada', items: [{ productId: availableProduct.id, quantity: 2 }] })
      .expect(201);

    expect(res.body.data.customerName).toBe('Ada');
    expect(res.body.data.status).toBe('PENDING');
    expect(res.body.data.totalPrice).toBe(8.4); // 4.2 × 2
    expect(res.body.data.items).toHaveLength(1);
    expect(res.body.data.items[0].quantity).toBe(2);
    expect(res.body.data.items[0].product.name).toBe('Cappuccino');
  });

  it('merges duplicate product lines into one item', async () => {
    const availableProduct = await prisma.product.findFirst({
      where: { name: 'Cappuccino' },
    });

    const res = await api
      .post('/api/orders')
      .send({
        customerName: 'Bob',
        items: [
          { productId: availableProduct.id, quantity: 1 },
          { productId: availableProduct.id, quantity: 3 },
        ],
      })
      .expect(201);

    expect(res.body.data.items).toHaveLength(1);
    expect(res.body.data.items[0].quantity).toBe(4);
    expect(res.body.data.totalPrice).toBe(16.8);
  });

  it('rejects a quantity of 0', async () => {
    const availableProduct = await prisma.product.findFirst({
      where: { name: 'Cappuccino' },
    });
    const res = await api
      .post('/api/orders')
      .send({ customerName: 'Ada', items: [{ productId: availableProduct.id, quantity: 0 }] })
      .expect(400);
    expect(res.body.error.message).toBe('Validation failed');
  });

  it('rejects an empty items array', async () => {
    const res = await api.post('/api/orders').send({ customerName: 'Ada', items: [] }).expect(400);
    expect(res.body.error.message).toBe('Validation failed');
  });

  it('rejects an unknown product', async () => {
    const res = await api
      .post('/api/orders')
      .send({
        customerName: 'Ada',
        items: [{ productId: '00000000-0000-4000-8000-000000000000', quantity: 1 }],
      })
      .expect(400);
    expect(res.body.error.message).toMatch(/do not exist/);
  });

  it('rejects ordering an unavailable product', async () => {
    const unavailableProduct = await prisma.product.findFirst({
      where: { name: 'Secret Test Blend' },
    });
    const res = await api
      .post('/api/orders')
      .send({ customerName: 'Ada', items: [{ productId: unavailableProduct.id, quantity: 1 }] })
      .expect(409);
    expect(res.body.error.message).toMatch(/unavailable/i);
  });
});

describe('GET /api/orders/:id', () => {
  beforeEach(async () => {
    await resetDb();
    await seedFixture();
  });

  it('returns the order with its line items', async () => {
    const availableProduct = await prisma.product.findFirst({
      where: { name: 'Cappuccino' },
    });

    const created = await api
      .post('/api/orders')
      .send({ customerName: 'Ada', items: [{ productId: availableProduct.id, quantity: 1 }] })
      .expect(201);

    const res = await api.get(`/api/orders/${created.body.data.id}`).expect(200);
    expect(res.body.data.totalPrice).toBe(4.2);
    expect(res.body.data.items[0].product.name).toBe('Cappuccino');
  });

  it('returns 404 for an unknown order', async () => {
    const res = await api.get('/api/orders/00000000-0000-4000-8000-000000000000').expect(404);
    expect(res.body.success).toBe(false);
  });
});
