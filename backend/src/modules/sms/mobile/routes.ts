import type { Request, Response, NextFunction } from 'express';
import { SmsService } from '../sms.service.js';
import { SendSmsSchema } from '../dto/sendSms.dto.js';

export async function sendSmsHandler(req: Request, res: Response, next: NextFunction) {
  try {
    const input = SendSmsSchema.parse(req.body);
    const userId = req.user?.id;
    const result = await SmsService.sendSms(input, userId);
    res.json(result);
  } catch (error) {
    next(error);
  }
}

export async function getSmsHandler(req: Request, res: Response, next: NextFunction) {
  try {
    const sms = await SmsService.getAllSMs();
    res.json({ items: sms });
  } catch (error) {
    next(error);
  }
}

export async function createSmHandler(req: Request, res: Response, next: NextFunction) {
  try {
    const sm = await SmsService.createSM(req.body);
    res.status(201).json(sm);
  } catch (error) {
    next(error);
  }
}

export async function updateSmHandler(req: Request, res: Response, next: NextFunction) {
  try {
    const { id } = req.params;
    if (!id) return res.status(400).json({ error: 'ID required' });
    const sm = await SmsService.updateSM(id, req.body);
    res.json(sm);
  } catch (error) {
    next(error);
  }
}

export async function deleteSmHandler(req: Request, res: Response, next: NextFunction) {
  try {
    const { id } = req.params;
    if (!id) return res.status(400).json({ error: 'ID required' });
    await SmsService.deleteSM(id);
    res.status(204).send();
  } catch (error) {
    next(error);
  }
}

export async function toggleSmActiveHandler(req: Request, res: Response, next: NextFunction) {
  try {
    const { id } = req.params;
    if (!id) return res.status(400).json({ error: 'ID required' });
    const sm = await SmsService.toggleSMActive(id);
    res.json(sm);
  } catch (error) {
    next(error);
  }
}

import { Router } from 'express';
import { requireAuth, requireRole } from '../../../middleware/jwtAuth.js';

const router = Router();

// All routes require auth
router.use(requireAuth);

// SMS sending (existing)
router.post('/send', sendSmsHandler);

// SM (Sales Manager) CRUD operations
router.get('/', getSmsHandler);
router.post('/', requireRole(['ADMIN']), createSmHandler);
router.put('/:id', requireRole(['ADMIN']), updateSmHandler);
router.delete('/:id', requireRole(['ADMIN']), deleteSmHandler);
router.patch('/:id/toggle-active', requireRole(['ADMIN']), toggleSmActiveHandler);

export default router;
