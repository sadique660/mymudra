// TODO: This file is disabled until routes.ts is refactored to match current schema
// The handlers in routes.ts use non-existent Prisma fields

/*
import { Router } from 'express';
import { jwtAuth } from '../../../middleware/jwtAuth.js';
import {
  getAssignedVisitsHandler,
  getFollowUpVisitsHandler,
  getVisitByIdHandler,
  completeVisitHandler,
  rescheduleVisitHandler,
} from './routes.js';

const router = Router();

// All routes require authentication
router.use(jwtAuth);

// Get assigned visits (today + tomorrow)
router.get('/assigned', getAssignedVisitsHandler);

// Get follow-up visits (rescheduled/pending)
router.get('/followup', getFollowUpVisitsHandler);

// Get visit by ID
router.get('/:id', getVisitByIdHandler);

// Complete visit
router.post('/:id/complete', completeVisitHandler);

// Reschedule visit
router.post('/:id/reschedule', rescheduleVisitHandler);

export default router;
*/

// Temporary placeholder export to prevent build errors
import { Router } from 'express';
const router = Router();
export default router;
