// src/modules/reports/web/routes.ts
import { Router } from 'express';
import { requireAuth } from '../../../middleware/jwtAuth.js';
import {
  getConversionRateReportHandler,
  getLeadsBySourceReportHandler,
  getLeadStatusReportHandler,
  getLeadAssignmentReportHandler,
  getTelecallerActivityReportHandler,
  exportConversionRateReportHandler,
  exportLeadsBySourceReportHandler,
  exportLeadStatusReportHandler,
  exportLeadAssignmentReportHandler,
  exportTelecallerActivityReportHandler,
  exportTelecallerActivityReportVisualHandler,
  getConvertedLeadsReportHandler,
  exportConvertedLeadsReportHandler,
  exportConvertedLeadsReportVisualHandler,
  getDisbursalReportHandler,
  exportDisbursalReportHandler,
  exportDisbursalReportVisualHandler,
  getPostponedLeadsReportHandler,
  exportPostponedLeadsReportHandler,
  exportPostponedLeadsReportVisualHandler,
  exportConversionRateReportVisualHandler,
} from './reports.controller.js';

const router = Router();

// All routes require authentication
router.use(requireAuth);

/**
 * Report Routes
 * 
 * Query Parameters for all endpoints:
 * - period: 'daily' | 'weekly' | '15days' | 'monthly' | 'custom'
 * - dateFrom: ISO date string (required if period=custom)
 * - dateTo: ISO date string (required if period=custom)
 */

// Conversion Rate Report
router.get('/conversion-rate', getConversionRateReportHandler);
router.get('/conversion-rate/export', exportConversionRateReportHandler);
router.get('/conversion-rate/export-visual', exportConversionRateReportVisualHandler);

// Leads by Source Report
router.get('/leads-by-source', getLeadsBySourceReportHandler);
router.get('/leads-by-source/export', exportLeadsBySourceReportHandler);

// Lead Status Distribution Report
router.get('/lead-status', getLeadStatusReportHandler);
router.get('/lead-status/export', exportLeadStatusReportHandler);

// Lead Assignment Performance Report
router.get('/lead-assignment', getLeadAssignmentReportHandler);
router.get('/lead-assignment/export', exportLeadAssignmentReportHandler);

// Telecaller Activity Report
router.get('/telecaller-activity', getTelecallerActivityReportHandler);
router.get('/telecaller-activity/export', exportTelecallerActivityReportHandler);
router.get('/telecaller-activity/export-visual', exportTelecallerActivityReportVisualHandler);

// Converted Leads Report
router.get('/converted-leads', getConvertedLeadsReportHandler);
router.get('/converted-leads/export', exportConvertedLeadsReportHandler);
router.get('/converted-leads/export-visual', exportConvertedLeadsReportVisualHandler);

// Disbursal Report
router.get('/disbursal', getDisbursalReportHandler);
router.get('/disbursal/export', exportDisbursalReportHandler);
router.get('/disbursal/export-visual', exportDisbursalReportVisualHandler);

// Postponed Leads Report
router.get('/postponed-leads', getPostponedLeadsReportHandler);
router.get('/postponed-leads/export', exportPostponedLeadsReportHandler);
router.get('/postponed-leads/export-visual', exportPostponedLeadsReportVisualHandler);

export default router;
