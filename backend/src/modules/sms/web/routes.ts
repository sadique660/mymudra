import { Router } from 'express';
import { requireAuth, requireRole } from '../../../middleware/jwtAuth.js';
import type { Request, Response, NextFunction } from 'express';
import { SmsService } from '../sms.service.js';
import { CreateSMInputSchema, UpdateSMInputSchema } from '../dto/sm.dto.js';

async function sendSmsHandler(req: Request, res: Response, next: NextFunction) {
  try {
    const { phone, message } = req.body;
    if (!phone || !message) {
      return res.status(400).json({ error: 'Phone and message required' });
    }

    const result = await SmsService.sendSms(phone, message);
    res.json(result);
  } catch (error) {
    next(error);
  }
}

async function getSmsHandler(req: Request, res: Response, next: NextFunction) {
  try {
    const sms = await SmsService.getAllSMs();
    res.json({ items: sms });
  } catch (error) {
    next(error);
  }
}

async function createSmHandler(req: Request, res: Response, next: NextFunction) {
  try {
    const input = CreateSMInputSchema.parse(req.body);
    const sm = await SmsService.createSM(input);
    res.status(201).json({ sm });
  } catch (error) {
    next(error);
  }
}

async function updateSmHandler(req: Request, res: Response, next: NextFunction) {
  try {
    const { id } = req.params;
    if (!id) return res.status(400).json({ error: 'ID required' });
    const input = UpdateSMInputSchema.parse(req.body);
    const sm = await SmsService.updateSM(id, input);
    res.json({ sm });
  } catch (error) {
    next(error);
  }
}

async function deleteSmHandler(req: Request, res: Response, next: NextFunction) {
  try {
    const { id } = req.params;
    if (!id) return res.status(400).json({ error: 'ID required' });
    await SmsService.deleteSM(id);
    res.status(204).send();
  } catch (error) {
    next(error);
  }
}

async function toggleSmActiveHandler(req: Request, res: Response, next: NextFunction) {
  try {
    const { id } = req.params;
    if (!id) return res.status(400).json({ error: 'ID required' });
    const sm = await SmsService.toggleSMActive(id);
    res.json({ sm });
  } catch (error) {
    next(error);
  }
}

const router = Router();

// All routes require authentication
router.use(requireAuth);

// SMS sending (existing)
router.post('/send', requireRole(['ADMIN']), sendSmsHandler);

// SM (Sales Manager) CRUD operations
// Allow ADMIN and SUPERVISOR (and other staff roles) to read the list,
// but restrict modifications to ADMIN only.
router.get('/', requireRole(['ADMIN', 'SUPERVISOR', 'SENIOR', 'TELECALLER', 'FIELD_AGENT']), getSmsHandler);
router.post('/', requireRole(['ADMIN']), createSmHandler);
router.put('/:id', requireRole(['ADMIN']), updateSmHandler);
router.delete('/:id', requireRole(['ADMIN']), deleteSmHandler);
router.patch('/:id/toggle-active', requireRole(['ADMIN']), toggleSmActiveHandler);

export default router;
