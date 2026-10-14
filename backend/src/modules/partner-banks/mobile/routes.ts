import type { Request, Response, NextFunction } from 'express';
import { PartnerBanksService } from '../partnerBanks.service.js';

export async function createPartnerBankHandler(req: Request, res: Response, next: NextFunction) {
  try {
    const bank = await PartnerBanksService.createPartnerBank(req.body);
    res.status(201).json({ bank });
  } catch (error) {
    next(error);
  }
}

export async function getPartnerBanksHandler(req: Request, res: Response, next: NextFunction) {
  try {
    const banks = await PartnerBanksService.getPartnerBanks();
    res.json({ items: banks });
  } catch (error) {
    next(error);
  }
}

export async function getPartnerBankHandler(req: Request, res: Response, next: NextFunction) {
  try {
    const { id } = req.params;
    if (!id) return res.status(400).json({ error: 'ID required' });
    const bank = await PartnerBanksService.getPartnerBankById(id);
    res.json({ bank });
  } catch (error) {
    next(error);
  }
}

export async function updatePartnerBankHandler(req: Request, res: Response, next: NextFunction) {
  try {
    const { id } = req.params;
    if (!id) return res.status(400).json({ error: 'ID required' });
    const bank = await PartnerBanksService.updatePartnerBank(id, req.body);
    res.json({ bank });
  } catch (error) {
    next(error);
  }
}

export async function deletePartnerBankHandler(req: Request, res: Response, next: NextFunction) {
  try {
    const { id } = req.params;
    if (!id) return res.status(400).json({ error: 'ID required' });
    await PartnerBanksService.deletePartnerBank(id);
    res.status(204).send();
  } catch (error) {
    next(error);
  }
}

export async function togglePartnerBankActiveHandler(req: Request, res: Response, next: NextFunction) {
  try {
    const { id } = req.params;
    if (!id) return res.status(400).json({ error: 'ID required' });
    const bank = await PartnerBanksService.togglePartnerBankActive(id);
    res.json({ bank });
  } catch (error) {
    next(error);
  }
}

import { Router } from 'express';
import { requireAuth, requireRole } from '../../../middleware/jwtAuth.js';

const router = Router();

// All routes require auth
router.use(requireAuth);

// Partner Bank CRUD operations
// Read operations are available to any authenticated mobile user
router.get('/', getPartnerBanksHandler);
router.get('/:id', getPartnerBankHandler);

// Mutating operations restricted to ADMIN role (aligns with web routes)
router.post('/', requireRole(['ADMIN']), createPartnerBankHandler);
router.put('/:id', requireRole(['ADMIN']), updatePartnerBankHandler);
router.delete('/:id', requireRole(['ADMIN']), deletePartnerBankHandler);
router.patch('/:id/toggle-active', requireRole(['ADMIN']), togglePartnerBankActiveHandler);

export default router;
