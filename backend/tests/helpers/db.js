import { prisma } from '../../src/db/prisma.js';

/** Clear every table (FK-safe order) so each test starts from a known state. */
export async function resetDb() {
  await prisma.orderItem.deleteMany();
  await prisma.order.deleteMany();
  await prisma.product.deleteMany();
  await prisma.category.deleteMany();
  await prisma.contactMessage.deleteMany();
}

/** Insert the standard fixtures used by the suites. */
export async function seedFixture() {
  const espressoCategory = await prisma.category.create({
    data: { name: 'Espresso Drinks', slug: 'espresso-drinks' },
  });
  const availableProduct = await prisma.product.create({
    data: {
      name: 'Cappuccino',
      description: 'Silky steamed milk over a double shot.',
      price: 4.2,
      categoryId: espressoCategory.id,
    },
  });
  const unavailableProduct = await prisma.product.create({
    data: { name: 'Secret Test Blend', price: 9.99, isAvailable: false },
  });
  const pastriesCategory = await prisma.category.create({
    data: { name: 'Pastries', slug: 'pastries' },
  });
  const pastry = await prisma.product.create({
    data: { name: 'Butter Croissant', price: 2.8, categoryId: pastriesCategory.id },
  });

  return { espressoCategory, availableProduct, unavailableProduct, pastriesCategory, pastry };
}
