import { Router } from 'express';
import { requireAuth } from '../../middleware/jwtAuth.js';
import { 
  getUserDashboardHandler, 
  getManagerDashboardHandler,
  getStatsHandler,
  getActivityHandler,
  getLeadStatusHandler,
  getLeadSourcesHandler,
  getTopPerformersHandler,
  getUpcomingFollowupsHandler,
  getRecentVisitsHandler
} from './dashboard.controller.js';

const router = Router();

// Protected routes
router.get('/user', requireAuth, getUserDashboardHandler);
router.get('/manager', requireAuth, getManagerDashboardHandler);
router.get('/stats', requireAuth, getStatsHandler);
router.get('/activity', requireAuth, getActivityHandler);
router.get('/lead-status', requireAuth, getLeadStatusHandler);
router.get('/lead-sources', requireAuth, getLeadSourcesHandler);
router.get('/top-performers', requireAuth, getTopPerformersHandler);
router.get('/upcoming-followups', requireAuth, getUpcomingFollowupsHandler);
router.get('/recent-visits', requireAuth, getRecentVisitsHandler);

export default router;
