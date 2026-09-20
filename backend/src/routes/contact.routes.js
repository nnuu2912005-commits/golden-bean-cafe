import { Router } from 'express';
import { validate } from '../middleware/validate.js';
import { contactLimiter } from '../middleware/rateLimiter.js';
import * as contactController from '../controllers/contact.controller.js';
import { contactMessageSchema } from '../validators/contact.validators.js';

const router = Router();

router.post('/', contactLimiter, validate(contactMessageSchema), contactController.create);

export default router;
