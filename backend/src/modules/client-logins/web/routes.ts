// src/modules/client-logins/web/routes.ts
import { Router } from 'express';
import { requireAuth } from '../../../middleware/jwtAuth.js';
import {
  createClientLoginHandler,
  updateClientLoginRemarksHandler,
  updateClientLoginHandler,
  getClientLoginHandler,
  listClientLoginsHandler,
  getConvertedLeadsHandler,
  deleteClientLoginHandler,
  uploadClientLoginDocumentsHandler,
  listClientLoginDocumentsHandler,
} from './clientLogins.controller.js';
import { uploadClientDocuments } from '../../../shared/utils/imageUpload.js';
import { requireRole } from '../../../middleware/jwtAuth.js';

const router = Router();

/**
 * All routes require authentication
 * Client login operations are for internal users (Senior, Supervisor) to onboard converted leads
 */
router.use(requireAuth);

// Route order matters: specific routes before parameterized routes
router.get('/converted-leads', getConvertedLeadsHandler); // Must come before /:id
router.post('/', createClientLoginHandler);
router.get('/', listClientLoginsHandler);
router.get('/:id/documents', listClientLoginDocumentsHandler);
router.post(
  '/:id/documents',
  uploadClientDocuments.array('files'),
  uploadClientLoginDocumentsHandler,
);
router.patch('/:id/remarks', requireRole(['ADMIN', 'SUPERVISOR']), updateClientLoginRemarksHandler);
router.get('/:id', getClientLoginHandler);
router.put('/:id', updateClientLoginHandler);
router.delete('/:id', deleteClientLoginHandler);

export default router;
