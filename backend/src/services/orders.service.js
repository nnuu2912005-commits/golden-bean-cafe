import { Prisma } from '@prisma/client';
import { prisma } from '../db/prisma.js';
import { ApiError } from '../utils/ApiError.js';

/** Map an order row (with items + products) to the API shape. */
function serializeOrder(order) {
  return {
    id: order.id,
    customerName: order.customerName,
    status: order.status,
    totalPrice: order.totalPrice.toNumber(),
    createdAt: order.createdAt,
    items: order.items.map((item) => ({
      id: item.id,
      productId: item.productId,
      quantity: item.quantity,
      price: item.price.toNumber(),
      product: item.product
        ? { id: item.product.id, name: item.product.name, imageUrl: item.product.imageUrl }
        : null,
    })),
  };
}

/** POST /api/orders */
export async function createOrder({ customerName, items }) {
  // 1. Merge duplicate product lines (UNIQUE(order_id, product_id)).
  const quantitiesByProduct = new Map();
  for (const item of items) {
    quantitiesByProduct.set(
      item.productId,
      (quantitiesByProduct.get(item.productId) ?? 0) + item.quantity,
    );
  }

  // 2. Load the products in one query and validate them.
  const productIds = [...quantitiesByProduct.keys()];
  const products = await prisma.product.findMany({ where: { id: { in: productIds } } });

  if (products.length !== productIds.length) {
    throw new ApiError(400, 'One or more products in the order do not exist.');
  }

  const unavailable = products.filter((product) => !product.isAvailable);
  if (unavailable.length > 0) {
    throw new ApiError(409, `"${unavailable[0].name}" is currently unavailable.`);
  }

  const priceById = new Map(products.map((product) => [product.id, product.price]));

  // 3. Build the line items and total using Decimal arithmetic (no float drift).
  const lineItems = [...quantitiesByProduct.entries()].map(([productId, quantity]) => ({
    productId,
    quantity,
    price: priceById.get(productId),
  }));

  const total = lineItems.reduce(
    (sum, item) => sum.plus(item.price.mul(item.quantity)),
    new Prisma.Decimal(0),
  );

  // 4. Create the order + items atomically.
  const order = await prisma.$transaction((tx) =>
    tx.order.create({
      data: {
        customerName,
        totalPrice: total,
        items: { create: lineItems },
      },
      include: { items: { include: { product: true } } },
    }),
  );

  return serializeOrder(order);
}

/** GET /api/orders/:id */
export async function getOrder(id) {
  const order = await prisma.order.findUnique({
    where: { id },
    include: { items: { include: { product: true } } },
  });
  if (!order) throw new ApiError(404, 'Order not found.');
  return serializeOrder(order);
}
