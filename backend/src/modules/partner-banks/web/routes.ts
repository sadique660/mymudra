import { Router } from 'express';
import { requireAuth, requireRole } from '../../../middleware/jwtAuth.js';
import type { Request, Response, NextFunction } from 'express';
import {
  createPartnerBankHandler,
  getPartnerBanksHandler,
  getPartnerBankHandler,
  updatePartnerBankHandler,
  deletePartnerBankHandler,
  togglePartnerBankActiveHandler,
} from '../partnerBanks.controller.js';

const router = Router();

// All routes require auth
router.use(requireAuth);

// Partner Bank CRUD operations
router.get('/', getPartnerBanksHandler);
router.get('/:id', getPartnerBankHandler);
router.post('/', requireRole(['ADMIN']), createPartnerBankHandler);
router.put('/:id', requireRole(['ADMIN']), updatePartnerBankHandler);
router.delete('/:id', requireRole(['ADMIN']), deletePartnerBankHandler);
router.patch('/:id/toggle-active', requireRole(['ADMIN']), togglePartnerBankActiveHandler);

export default router;
