import { prisma } from '../db/prisma.js';

/** POST /api/contact */
export async function createContactMessage({ name, email, message }) {
  const created = await prisma.contactMessage.create({ data: { name, email, message } });
  return {
    id: created.id,
    name: created.name,
    email: created.email,
    createdAt: created.createdAt,
  };
}
