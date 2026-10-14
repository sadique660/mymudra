// src/modules/roles/mobile/routes.ts
import { Router } from 'express';
import { requireAuth, requireRole } from '../../../middleware/jwtAuth.js';
import {
  getRolesHandler,
  getRoleHandler,
  createRoleHandler,
  updateRoleHandler,
  deleteRoleHandler
} from './roles.controller.js';

const router = Router();

// All routes require auth for mobile
router.use(requireAuth);

// Get all roles - accessible to authenticated mobile users
router.get('/', getRolesHandler);
router.get('/:id', getRoleHandler);

// CRUD operations for roles - admin only (same as web)
router.post('/', requireRole(['ADMIN']), createRoleHandler);
router.put('/:id', requireRole(['ADMIN']), updateRoleHandler);
router.delete('/:id', requireRole(['ADMIN']), deleteRoleHandler);

export default router;
