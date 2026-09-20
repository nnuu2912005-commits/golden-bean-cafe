import { prisma } from '../db/prisma.js';
import { ApiError } from '../utils/ApiError.js';

const UUID_RE = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

/** Map a product row to the API shape (money as JS number for JSON). */
function serializeProduct(product) {
  return {
    id: product.id,
    name: product.name,
    description: product.description,
    price: product.price.toNumber(),
    imageUrl: product.imageUrl,
    isAvailable: product.isAvailable,
    categoryId: product.categoryId,
    category: product.category
      ? { id: product.category.id, name: product.category.name, slug: product.category.slug }
      : null,
    createdAt: product.createdAt,
    updatedAt: product.updatedAt,
  };
}

/**
 * Accepts a category slug, name, or id from the ?category= query param.
 * Returns a Prisma `where` clause for the category relation, or undefined.
 */
function categoryWhere(category) {
  if (!category) return undefined;
  return UUID_RE.test(category)
    ? { id: category }
    : { OR: [{ slug: category }, { name: category }] };
}

/** Normalise empty strings to null so optional text fields stay clean. */
function normalizeInput(data) {
  const clean = { ...data };
  for (const key of ['description', 'imageUrl']) {
    if (clean[key] === '') clean[key] = null;
  }
  return clean;
}

async function assertCategoryExists(categoryId) {
  if (!categoryId) return;
  const category = await prisma.category.findUnique({ where: { id: categoryId } });
  if (!category) {
    throw new ApiError(400, `Category ${categoryId} does not exist.`);
  }
}

/** GET /api/menu?category=&available= */
export async function listMenu({ category, includeUnavailable = false }) {
  const products = await prisma.product.findMany({
    where: {
      ...(category ? { category: categoryWhere(category) } : {}),
      ...(includeUnavailable ? {} : { isAvailable: true }),
    },
    include: { category: true },
    orderBy: [{ category: { name: 'asc' } }, { name: 'asc' }],
  });
  return products.map(serializeProduct);
}

/** GET /api/menu/:id */
export async function getProduct(id) {
  const product = await prisma.product.findUnique({
    where: { id },
    include: { category: true },
  });
  if (!product) throw new ApiError(404, 'Product not found.');
  return serializeProduct(product);
}

/** POST /api/menu (admin) */
export async function createProduct(input) {
  const data = normalizeInput(input);
  await assertCategoryExists(data.categoryId ?? null);
  const product = await prisma.product.create({
    data: { ...data, categoryId: data.categoryId ?? null },
    include: { category: true },
  });
  return serializeProduct(product);
}

/** PUT /api/menu/:id (admin) */
export async function updateProduct(id, input) {
  const existing = await prisma.product.findUnique({ where: { id }, select: { id: true } });
  if (!existing) throw new ApiError(404, 'Product not found.');

  const data = normalizeInput(input);
  await assertCategoryExists(data.categoryId ?? null);

  const product = await prisma.product.update({
    where: { id },
    data,
    include: { category: true },
  });
  return serializeProduct(product);
}

/** DELETE /api/menu/:id (admin) */
export async function deleteProduct(id) {
  const existing = await prisma.product.findUnique({ where: { id }, select: { id: true } });
  if (!existing) throw new ApiError(404, 'Product not found.');
  await prisma.product.delete({ where: { id } });
}
