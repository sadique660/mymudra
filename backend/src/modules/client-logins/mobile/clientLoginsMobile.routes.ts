// src/modules/client-logins/mobile/clientLoginsMobile.routes.ts
import { Router } from 'express';
import { requireAuth, requireRole } from '../../../middleware/jwtAuth.js';
import {
  getConvertedLeadsForMobileHandler,
  getClientLoginStatsHandler,
  getClientLoginsForMobileHandler,
  updateClientLoginForMobileHandler,
} from './clientLoginsMobile.controller.js';

const router = Router();

/**
 * All routes require authentication
 * Client login operations are for SUPERVISOR role only
 */
router.use(requireAuth);
router.use(requireRole(['SUPERVISOR']));

// Get converted leads with pagination and search
router.get('/converted-leads', getConvertedLeadsForMobileHandler);

// Get client login statistics
router.get('/stats', getClientLoginStatsHandler);

// Get client logins with pagination and search
router.get('/', getClientLoginsForMobileHandler);

// Update client login (limited fields)
router.patch('/:id', updateClientLoginForMobileHandler);

export default router;
