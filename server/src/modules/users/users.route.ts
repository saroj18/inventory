import { Router } from 'express';
import { USER_ROLES, UserRole } from '../../constants/roles.js';
import { AccessOnlyFor } from '../../middleware/auth.middleware.js';
import { usersController } from './users.controller.js';

const router = Router();

const allRoles = AccessOnlyFor(USER_ROLES as UserRole[]);

const adminOnly = AccessOnlyFor([UserRole.ADMIN]);

router
  .route('/me')
  .get(allRoles, usersController.getMe)
  .patch(allRoles, usersController.updateMe);

router.route('/').get(adminOnly, usersController.list);

router
  .route('/:id')
  .get(allRoles, usersController.getById)
  .patch(allRoles, usersController.update)
  .delete(adminOnly, usersController.remove);

router.route('/:id/role').patch(adminOnly, usersController.changeRole);

router.route('/:id/active').patch(adminOnly, usersController.setActive);

router.route('/:id/status').patch(adminOnly, usersController.setActive);

export default router;
