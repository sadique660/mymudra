import { Router } from 'express';
import { requireAuth, requireRole } from '../../middleware/jwtAuth.js';
import { sendSmsHandler, getSmsHandler, createSmHandler, updateSmHandler, deleteSmHandler, toggleSmActiveHandler } from './sms.controller.js';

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
