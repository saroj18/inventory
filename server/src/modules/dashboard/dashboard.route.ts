import { Router } from 'express';
import { USER_ROLES, UserRole } from '../../constants/roles.js';
import { AccessOnlyFor } from '../../middleware/auth.middleware.js';
import { dashboardController } from './dashboard.controller.js';

const router = Router();

router
  .route('/')
  .get(AccessOnlyFor(USER_ROLES as UserRole[]), dashboardController.get);

export default router;
