import { Router } from 'express';
import { UserRole } from '../../constants/roles.js';
import { AccessOnlyFor } from '../../middleware/auth.middleware.js';
import { ordersController } from './orders.controller.js';

const router = Router();

const allRoles = AccessOnlyFor([
  UserRole.ADMIN,
  UserRole.WHOLESALER,
  UserRole.CUSTOMER,
]);

router
  .route('/checkout')
  .post(AccessOnlyFor([UserRole.CUSTOMER]), ordersController.checkout);

router.route('/').get(allRoles, ordersController.list);

router.route('/').post(allRoles, ordersController.create);

router.route('/stats').get(allRoles, ordersController.stats);

router.route('/:id/timeline').get(allRoles, ordersController.timeline);

router.route('/:id').get(allRoles, ordersController.getById);

router.route('/:id/status').patch(allRoles, ordersController.updateStatus);

router.route('/:id/cancel').post(allRoles, ordersController.cancel);

export default router;
