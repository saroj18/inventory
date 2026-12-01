import { Router } from 'express';
import { UserRole } from '../../constants/roles.js';
import { AccessOnlyFor } from '../../middleware/auth.middleware.js';
import { usersController } from '../users/users.controller.js';
import { adminController } from './admin.controller.js';

const router = Router();

const adminOnly = AccessOnlyFor([UserRole.ADMIN]);

router.route('/overview').get(adminOnly, adminController.overview);


router.route('/users').get(adminOnly, usersController.list);

router.route('/users/:id/role').patch(adminOnly, usersController.changeRole);

router.route('/users/:id/active').patch(adminOnly, usersController.setActive);

router.route('/users/:id').delete(adminOnly, usersController.remove);

export default router;
