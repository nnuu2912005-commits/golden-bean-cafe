/**
 * Coffee Shop — seed script
 *
 * Populates sample categories and products. Idempotent: safe to run
 * repeatedly (upserts keyed on category.slug / product.name).
 *
 *   npm run db:seed        (PostgreSQL schema)
 *   npm run db:seed:local  (SQLite schema)
 */
import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

const categories = [
  {
    name: 'Espresso Drinks',
    slug: 'espresso-drinks',
    description: 'Classic Italian shots and their milk-based mates.',
  },
  {
    name: 'Brewed Coffee',
    slug: 'brewed-coffee',
    description: 'Slow-brewed, single-origin and house blends.',
  },
  {
    name: 'Cold & Frappé',
    slug: 'cold-frappe',
    description: 'Iced, blended and refreshing.',
  },
  {
    name: 'Tea & Infusions',
    slug: 'tea',
    description: 'Loose-leaf teas and herbal infusions.',
  },
  {
    name: 'Pastries & Bites',
    slug: 'pastries',
    description: 'Baked fresh every morning by our bakers.',
  },
];

const products = [
  // Espresso Drinks
  {
    name: 'Classic Espresso',
    categorySlug: 'espresso-drinks',
    price: 2.5,
    description: 'A single 30 ml shot of our house blend — bold, syrupy, intense.',
  },
  {
    name: 'Double Espresso',
    categorySlug: 'espresso-drinks',
    price: 3.5,
    description: 'Two shots of pure focus. For the purists.',
  },
  {
    name: 'Cappuccino',
    categorySlug: 'espresso-drinks',
    price: 4.2,
    description: 'Espresso with silky steamed milk and a thick cocoa-dusted foam cap.',
  },
  {
    name: 'Caffè Latte',
    categorySlug: 'espresso-drinks',
    price: 4.5,
    description: 'Smooth, velvety steamed milk poured over a double shot.',
  },
  {
    name: 'Caramel Macchiato',
    categorySlug: 'espresso-drinks',
    price: 5.0,
    description: 'Vanilla-sweetened milk, espresso, and a caramel drizzle crown.',
  },

  // Brewed Coffee
  {
    name: 'House Drip Coffee',
    categorySlug: 'brewed-coffee',
    price: 3.0,
    description: 'Our rotating single-origin, brewed fresh to order.',
  },
  {
    name: 'Pour-Over Ethiopia',
    categorySlug: 'brewed-coffee',
    price: 4.8,
    description: 'Floral, citrusy Yirgacheffe brewed by hand, cup by cup.',
  },
  {
    name: 'Cold Brew',
    categorySlug: 'brewed-coffee',
    price: 4.6,
    description: 'Slow-steeped for 18 hours. Naturally sweet and low in acidity.',
  },

  // Cold & Frappé
  {
    name: 'Iced Caramel Latte',
    categorySlug: 'cold-frappe',
    price: 5.2,
    description: 'Double espresso, ice, cold milk, and house caramel.',
  },
  {
    name: 'Mocha Frappé',
    categorySlug: 'cold-frappe',
    price: 5.6,
    description: 'Blended chocolate, espresso, and cream with a whipped top.',
  },
  {
    name: 'Mango Passion Cooler',
    categorySlug: 'cold-frappe',
    price: 4.9,
    description: 'A bright, tropical caffeine-free refresher.',
  },

  // Tea & Infusions
  {
    name: 'Earl Grey',
    categorySlug: 'tea',
    price: 3.2,
    description: 'Black tea with bergamot — the classic afternoon cup.',
  },
  {
    name: 'Jasmine Green Tea',
    categorySlug: 'tea',
    price: 3.4,
    description: 'Delicate green tea scented with jasmine blossoms.',
  },
  {
    name: 'Mint Chamomile',
    categorySlug: 'tea',
    price: 3.2,
    description: 'A calming herbal infusion for slow evenings.',
  },

  // Pastries & Bites
  {
    name: 'Butter Croissant',
    categorySlug: 'pastries',
    price: 2.8,
    description: 'Laminated all day, flaky on the outside, airy inside.',
  },
  {
    name: 'Blueberry Muffin',
    categorySlug: 'pastries',
    price: 3.1,
    description: 'Bursting with blueberries and a crunchy sugar top.',
  },
  {
    name: 'Almond Biscotti',
    categorySlug: 'pastries',
    price: 3.0,
    description: 'Twice-baked, nutty, and perfect for dunking.',
  },
];

async function main() {
  console.log('🌱 Seeding coffee shop data…');

  const categoryBySlug = new Map();

  for (const category of categories) {
    const row = await prisma.category.upsert({
      where: { slug: category.slug },
      update: category,
      create: category,
    });
    categoryBySlug.set(category.slug, row.id);
  }

  for (const product of products) {
    const { categorySlug, ...data } = product;
    const categoryId = categoryBySlug.get(categorySlug);

    // Product.name is intentionally not unique, so a plain upsert-by-name
    // won't work. findFirst keeps the seed idempotent for repeated runs.
    const existing = await prisma.product.findFirst({ where: { name: data.name } });

    if (existing) {
      await prisma.product.update({ where: { id: existing.id }, data: { ...data, categoryId } });
    } else {
      await prisma.product.create({ data: { ...data, categoryId } });
    }
  }

  console.log(`✅ Seeded ${categories.length} categories and ${products.length} products.`);
}

main()
  .catch((error) => {
    console.error('❌ Seed failed:', error);
    process.exitCode = 1;
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
