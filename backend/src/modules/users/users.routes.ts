import { Router } from 'express';
import { requireWebAdmin, requireRole } from '../../middleware/jwtAuth.js';
import { 
  getCurrentUserHandler, 
  createUserHandler, 
  listUsersHandler,
  updateUserHandler,
  deleteUserHandler,
  changeUserStatusHandler,
  getTelecallersHandler,
  getSeniorsHandler,
  assignRoleHandler,
  getRolesHandler
} from './users.controller.js';

const router = Router();

// All routes require web admin authentication
router.use(requireWebAdmin);

// All routes are admin-only (enforced by requireWebAdmin)
router.get('/me', getCurrentUserHandler);
router.post('/', createUserHandler);
router.get('/', listUsersHandler);
router.put('/:id', updateUserHandler);
router.delete('/:id', deleteUserHandler);
router.patch('/:id/status', changeUserStatusHandler);
router.get('/telecallers', getTelecallersHandler);
router.get('/seniors', getSeniorsHandler);
router.post('/:id/assign-role', assignRoleHandler);
router.get('/roles', getRolesHandler);

export default router;
