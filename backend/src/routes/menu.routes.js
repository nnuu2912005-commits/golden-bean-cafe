import { Router } from 'express';
import { validate } from '../middleware/validate.js';
import { adminAuth } from '../middleware/adminAuth.js';
import { adminLimiter } from '../middleware/rateLimiter.js';
import * as menuController from '../controllers/menu.controller.js';
import {
  productInputSchema,
  productUpdateSchema,
  productIdParamSchema,
} from '../validators/menu.validators.js';

const router = Router();

// Public
router.get('/', menuController.list); // ?category=slug|name|id  ?available=true|false
router.get('/:id', validate(productIdParamSchema, 'params'), menuController.getOne);

// Admin (requires x-admin-key header; rate-limited per IP)
router.post('/', adminLimiter, adminAuth, validate(productInputSchema), menuController.create);
router.put(
  '/:id',
  adminLimiter,
  adminAuth,
  validate(productIdParamSchema, 'params'),
  validate(productUpdateSchema),
  menuController.update,
);
router.delete(
  '/:id',
  adminLimiter,
  adminAuth,
  validate(productIdParamSchema, 'params'),
  menuController.remove,
);

export default router;
