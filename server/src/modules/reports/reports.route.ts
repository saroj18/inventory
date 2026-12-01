import { Router } from 'express';
import { UserRole } from '../../constants/roles.js';
import { AccessOnlyFor } from '../../middleware/auth.middleware.js';
import { reportsController } from './reports.controller.js';

const router = Router();

const adminOrWholesaler = AccessOnlyFor([UserRole.ADMIN, UserRole.WHOLESALER]);

router.route('/sales').get(adminOrWholesaler, reportsController.sales);

router
  .route('/top-products')
  .get(adminOrWholesaler, reportsController.topProducts);

router
  .route('/admin/dashboard')
  .get(adminOrWholesaler, reportsController.adminDashboard);

router.route('/admin').get(adminOrWholesaler, reportsController.adminReport);

router
  .route('/wholesaler/dashboard')
  .get(adminOrWholesaler, reportsController.wholesalerDashboard);

export default router;
