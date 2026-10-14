import { Router } from 'express';
import { requireAuth, requireRole } from '../../middleware/jwtAuth.js';
import { getLogsHandler, getLogHandler } from './logs.controller.js';

const router = Router();

// All routes require admin
router.use(requireAuth, requireRole(['ADMIN']));

router.get('/', getLogsHandler);
router.get('/:id', getLogHandler);

export default router;
