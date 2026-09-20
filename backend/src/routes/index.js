import { Router } from 'express';
import menuRoutes from './menu.routes.js';
import ordersRoutes from './orders.routes.js';
import contactRoutes from './contact.routes.js';

const router = Router();

router.use('/menu', menuRoutes);
router.use('/orders', ordersRoutes);
router.use('/contact', contactRoutes);

export default router;
