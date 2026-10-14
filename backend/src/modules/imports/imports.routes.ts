import { Router } from 'express';
import { requireWebAdmin } from '../../middleware/jwtAuth.js';
import { importLeadsHandler } from './imports.controller.js';

const router = Router();

// All routes require web admin authentication (ADMIN role enforced)
router.use(requireWebAdmin);

router.post('/leads', importLeadsHandler);

export default router;
