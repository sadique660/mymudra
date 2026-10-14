import { Router } from 'express';
import { requireAuth } from '../../middleware/jwtAuth.js';
import {
  createFieldVisitHandler,
  getMyFieldVisitsHandler,
  getFieldVisitHandler,
  updateFieldVisitHandler,
} from './fieldVisits.controller.js';

const router = Router();

// All routes require auth
router.use(requireAuth);

router.post('/', createFieldVisitHandler);
router.get('/my', getMyFieldVisitsHandler);
router.get('/:id', getFieldVisitHandler);
router.put('/:id', updateFieldVisitHandler);

export default router;
