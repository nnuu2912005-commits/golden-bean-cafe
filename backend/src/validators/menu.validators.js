import { z } from 'zod';

const priceSchema = z
  .number({ invalid_type_error: 'price must be a number in dollars' })
  .positive('price must be greater than 0')
  .max(99999.99, 'price is too large')
  .multipleOf(0.01, 'price can have at most 2 decimal places');

/** Validate the body of POST /api/menu (create product). */
export const productInputSchema = z
  .object({
    name: z.string().trim().min(1, 'name is required').max(120, 'name is too long'),
    description: z.string().trim().max(1000, 'description is too long').nullable().optional(),
    price: priceSchema,
    imageUrl: z
      .string()
      .trim()
      .url('imageUrl must be a valid URL')
      .max(2000, 'imageUrl is too long')
      .nullable()
      .optional(),
    categoryId: z.string().uuid('categoryId must be a valid UUID').nullable().optional(),
    isAvailable: z.boolean().optional(),
  })
  .strict();

/** Validate the body of PUT /api/menu/:id (update product). All fields optional. */
export const productUpdateSchema = productInputSchema.partial();

/** Validate the :id route parameter (must be a UUID). */
export const productIdParamSchema = z.object({
  id: z.string().uuid('product id must be a valid UUID'),
});
