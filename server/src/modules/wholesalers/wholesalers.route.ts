import { Router } from 'express';
import { UserRole } from '../../constants/roles.js';
import { AccessOnlyFor } from '../../middleware/auth.middleware.js';
import { wholesalersController } from './wholesalers.controller.js';

const router = Router();

const adminOrWholesaler = AccessOnlyFor([UserRole.ADMIN, UserRole.WHOLESALER]);

const admin = AccessOnlyFor([UserRole.ADMIN]);

router.route('/profile').post(adminOrWholesaler, wholesalersController.create);

router
  .route('/profile/me')
  .get(adminOrWholesaler, wholesalersController.getMe)
  .patch(adminOrWholesaler, wholesalersController.updateMe);

router.route('/').get(admin, wholesalersController.list);

router.route('/:id/verify').patch(admin, wholesalersController.verify);

router
  .route('/:id')
  .get(
    AccessOnlyFor([UserRole.ADMIN, UserRole.WHOLESALER, UserRole.CUSTOMER]),
    wholesalersController.getPublic,
  );

export default router;
