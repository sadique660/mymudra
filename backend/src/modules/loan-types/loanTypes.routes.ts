import { Router } from 'express';
import { requireAuth, requireRole } from '../../middleware/jwtAuth.js';
import {
  createLoanTypeHandler,
  getLoanTypesHandler,
  getLoanTypeHandler,
  updateLoanTypeHandler,
  deleteLoanTypeHandler,
  toggleLoanTypeActiveHandler,
} from './loanTypes.controller.js';

const router = Router();

// All routes require auth
router.use(requireAuth);

router.post('/', requireRole(['ADMIN']), createLoanTypeHandler);
router.get('/', getLoanTypesHandler);
router.get('/:id', getLoanTypeHandler);
router.put('/:id', requireRole(['ADMIN']), updateLoanTypeHandler);
router.patch('/:id/toggle-active', requireRole(['ADMIN']), toggleLoanTypeActiveHandler);
router.delete('/:id', requireRole(['ADMIN']), deleteLoanTypeHandler);

export default router;
