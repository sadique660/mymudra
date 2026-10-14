import { Router } from 'express';
import { requireAuth, requireRole } from '../../middleware/jwtAuth.js';
import { getStatsHandler, getDashboardHandler } from './admin.controller.js';
import {
  getRolesHandler,
  getRoleHandler,
  createRoleHandler,
  updateRoleHandler,
  deleteRoleHandler
} from '../roles/web/roles.controller.js';

const router = Router();

// Admin only routes
router.get('/stats', requireAuth, requireRole(['ADMIN']), getStatsHandler);
router.get('/dashboard', requireAuth, requireRole(['ADMIN']), getDashboardHandler);

// Roles routes under admin
router.use(requireAuth);
router.get('/roles', getRolesHandler);
router.get('/roles/:id', getRoleHandler);
router.post('/roles', requireRole(['ADMIN']), createRoleHandler);
router.put('/roles/:id', requireRole(['ADMIN']), updateRoleHandler);
router.delete('/roles/:id', requireRole(['ADMIN']), deleteRoleHandler);

export default router;
