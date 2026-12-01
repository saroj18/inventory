import { Router } from 'express';
import { USER_ROLES, UserRole } from '../../constants/roles.js';
import { AccessOnlyFor } from '../../middleware/auth.middleware.js';
import { authController } from './auth.controller.js';

const router = Router();

const allRoles = AccessOnlyFor(USER_ROLES as UserRole[]);

router.route('/register').post(authController.register);

router.route('/login').post(authController.login);

router.route('/refresh-token').post(authController.refreshToken);

router.route('/refresh').post(authController.refreshToken);

router.route('/logout').post(authController.logout);

router.route('/logout-all').post(allRoles, authController.logoutAll);

router.route('/forgot-password').post(authController.forgotPassword);

router.route('/reset-password').post(authController.resetPassword);

router.route('/activate').post(authController.activate);

router.route('/me').get(allRoles, authController.me);

router.route('/me').patch(allRoles, authController.updateProfile);

router.route('/change-password').patch(allRoles, authController.changePassword);

router.route('/sessions').get(allRoles, authController.sessions);

export default router;
