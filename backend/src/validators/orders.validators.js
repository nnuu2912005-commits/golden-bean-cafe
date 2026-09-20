import { z } from 'zod';

const orderItemSchema = z.object({
  productId: z.string().uuid('productId must be a valid UUID'),
  quantity: z
    .number()
    .int('quantity must be a whole number')
    .min(1, 'quantity must be at least 1')
    .max(99, 'quantity is too large'),
});

/** Validate the body of POST /api/orders. */
export const createOrderSchema = z
  .object({
    customerName: z
      .string()
      .trim()
      .min(1, 'customerName is required')
      .max(120, 'customerName is too long'),
    items: z
      .array(orderItemSchema)
      .min(1, 'an order must contain at least one item')
      .max(50, 'too many items in one order'),
  })
  .strict();

/** Validate the :id route parameter for GET /api/orders/:id. */
export const orderIdParamSchema = z.object({
  id: z.string().uuid('order id must be a valid UUID'),
});
