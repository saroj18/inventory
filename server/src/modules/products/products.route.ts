import { Router } from 'express';
import { UserRole } from '../../constants/roles.js';
import { AccessOnlyFor } from '../../middleware/auth.middleware.js';
import { upload } from '../../middleware/multer.middleware.js';
import { productsController } from './products.controller.js';

const router = Router();

const everyone = AccessOnlyFor([
  UserRole.ADMIN,
  UserRole.WHOLESALER,
  UserRole.CUSTOMER,
]);

const adminOrWholesaler = AccessOnlyFor([UserRole.ADMIN, UserRole.WHOLESALER]);

router
  .route('/')
  .get(everyone, productsController.list)
  .post(
    adminOrWholesaler,
    upload.array('images', 10),
    productsController.create,
  );

router
  .route('/my-products')
  .get(adminOrWholesaler, productsController.getMyProducts);

router.route('/slug/:slug').get(everyone, productsController.getBySlug);

router
  .route('/:id')
  .get(everyone, productsController.getById)
  .patch(adminOrWholesaler, productsController.update)
  .delete(adminOrWholesaler, productsController.remove);

export default router;
