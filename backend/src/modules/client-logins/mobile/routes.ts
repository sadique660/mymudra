// src/modules/client-logins/mobile/routes.ts
import { Router } from 'express';
import { requireAuth } from '../../../middleware/jwtAuth.js';
import {
  createClientLoginHandler,
  updateClientLoginHandler,
  getClientLoginHandler,
  listClientLoginsHandler,
  getConvertedLeadsHandler,
  deleteClientLoginHandler,
  getStatsHandler
} from './clientLogins.controller.js';

const router = Router();

/**
 * All routes require authentication
 * Client login operations are for internal users (Senior, Supervisor) to onboard converted leads
 * Mobile responses use wrapped format for better client handling
 */
router.use(requireAuth);

// Route order matters: specific routes before parameterized routes
router.get('/converted-leads', getConvertedLeadsHandler); // Must come before /:id
router.get('/stats', getStatsHandler); // Add stats endpoint
router.post('/', createClientLoginHandler);
router.get('/', listClientLoginsHandler);
router.get('/:id', getClientLoginHandler);
router.put('/:id', updateClientLoginHandler);
router.delete('/:id', deleteClientLoginHandler);

export default router;
