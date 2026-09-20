import { asyncHandler } from '../utils/asyncHandler.js';
import * as ordersService from '../services/orders.service.js';

/** POST /api/orders */
export const create = asyncHandler(async (req, res) => {
  const order = await ordersService.createOrder(req.body);
  res.status(201).json({ success: true, data: order });
});

/** GET /api/orders/:id */
export const getOne = asyncHandler(async (req, res) => {
  const order = await ordersService.getOrder(req.params.id);
  res.json({ success: true, data: order });
});
