import { Router } from 'express';
import { requireAuth, requireRole } from '../../middleware/jwtAuth.js';
import {
  createLocationHandler,
  getLocationsHandler,
  getLocationHandler,
  updateLocationHandler,
  deleteLocationHandler,
  toggleLocationActiveHandler,
  getLocationsByParentHandler,
} from './locations.controller.js';

const router = Router();

// All routes require auth
router.use(requireAuth);

router.post('/', requireRole(['ADMIN']), createLocationHandler);
router.get('/', getLocationsHandler);
router.get('/:id', getLocationHandler);
router.put('/:id', requireRole(['ADMIN']), updateLocationHandler);
router.patch('/:id/toggle-active', toggleLocationActiveHandler);
router.delete('/:id', requireRole(['ADMIN']), deleteLocationHandler);
router.get('/parent/:parentId', getLocationsByParentHandler);

export default router;
