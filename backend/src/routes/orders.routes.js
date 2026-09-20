import { Router } from 'express';
import { validate } from '../middleware/validate.js';
import { ordersLimiter } from '../middleware/rateLimiter.js';
import * as ordersController from '../controllers/orders.controller.js';
import { createOrderSchema, orderIdParamSchema } from '../validators/orders.validators.js';

const router = Router();

router.post('/', ordersLimiter, validate(createOrderSchema), ordersController.create);
router.get('/:id', validate(orderIdParamSchema, 'params'), ordersController.getOne);

export default router;
