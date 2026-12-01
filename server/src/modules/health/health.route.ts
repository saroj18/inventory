import { Router } from 'express';
import { healthController } from './health.controller.js';

const router = Router();

router.route('/health').get(healthController.live);

router.route('/health/detailed').get(healthController.health);

export default router;
