import { asyncHandler } from '../utils/asyncHandler.js';
import * as menuService from '../services/menu.service.js';

/** GET /api/menu?category=&available= */
export const list = asyncHandler(async (req, res) => {
  const category = req.query.category;
  const includeUnavailable = req.query.available === 'false';
  const products = await menuService.listMenu({ category, includeUnavailable });
  res.json({ success: true, count: products.length, data: products });
});

/** GET /api/menu/:id */
export const getOne = asyncHandler(async (req, res) => {
  const product = await menuService.getProduct(req.params.id);
  res.json({ success: true, data: product });
});

/** POST /api/menu (admin) */
export const create = asyncHandler(async (req, res) => {
  const product = await menuService.createProduct(req.body);
  res.status(201).json({ success: true, data: product });
});

/** PUT /api/menu/:id (admin) */
export const update = asyncHandler(async (req, res) => {
  const product = await menuService.updateProduct(req.params.id, req.body);
  res.json({ success: true, data: product });
});

/** DELETE /api/menu/:id (admin) */
export const remove = asyncHandler(async (req, res) => {
  await menuService.deleteProduct(req.params.id);
  res.status(200).json({ success: true, message: 'Product deleted.' });
});
