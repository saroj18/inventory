import { Router } from 'express';
import { UserRole } from '../../constants/roles.js';
import { AccessOnlyFor } from '../../middleware/auth.middleware.js';
import { customersController } from './customers.controller.js';

const router = Router();

const adminOrCustomer = AccessOnlyFor([UserRole.ADMIN, UserRole.CUSTOMER]);

const admin = AccessOnlyFor([UserRole.ADMIN, UserRole.WHOLESALER]);

router.route('/profile').post(adminOrCustomer, customersController.create);

router
  .route('/profile/me')
  .get(adminOrCustomer, customersController.getMe)
  .patch(adminOrCustomer, customersController.updateMe);

router.route('/').get(admin, customersController.list);

router.route('/user/:id').get(admin, customersController.getByUserId);

export default router;
