// src/modules/roles/web/routes.ts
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

// All routes require auth
router.use(requireAuth);

// Get all roles - accessible to all authenticated users
router.get('/', getRolesHandler);
router.get('/:id', getRoleHandler);

// CRUD operations for roles - admin only
router.post('/', requireRole(['ADMIN']), createRoleHandler);
router.put('/:id', requireRole(['ADMIN']), updateRoleHandler);
router.delete('/:id', requireRole(['ADMIN']), deleteRoleHandler);

export default router;
