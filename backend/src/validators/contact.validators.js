import { z } from 'zod';

/** Validate the body of POST /api/contact. */
export const contactMessageSchema = z
  .object({
    name: z.string().trim().min(1, 'name is required').max(120, 'name is too long'),
    email: z
      .string()
      .trim()
      .email('email must be a valid email address')
      .max(254, 'email is too long'),
    message: z
      .string()
      .trim()
      .min(10, 'message must be at least 10 characters')
      .max(5000, 'message is too long'),
  })
  .strict();
