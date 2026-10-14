import express from 'express';
import { getConversionStats } from './conversionReports.controller.js';
import { jwtAuth } from '../../../middleware/jwtAuth.js';

const router = express.Router();

// Get conversion statistics
router.post('/stats', jwtAuth, getConversionStats);

export default router;
