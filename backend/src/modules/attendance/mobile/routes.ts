// src/modules/attendance/mobile/routes.ts
import { Router } from 'express';
import { jwtAuth } from '../../../middleware/jwtAuth.js';
import {
  checkInHandler,
  checkOutHandler,
  getStatusHandler,
} from './attendance.controller.js';

const router = Router();

// All routes require authentication
router.use(jwtAuth);

/**
 * Mobile Attendance Routes
 * 
 * These routes are for mobile/web app users to check in/out
 */

// Get today's attendance status
router.get('/status', getStatusHandler);

// Check in
router.post('/checkin', checkInHandler);

// Check out
router.post('/checkout', checkOutHandler);

export default router;
