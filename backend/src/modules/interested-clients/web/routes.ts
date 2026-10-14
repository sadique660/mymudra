import { Router } from 'express';
import { InterestedClientsController } from './interested-clients.controller.js';
import { requireAuth } from '../../../middleware/jwtAuth.js';

const router = Router();

router.use(requireAuth);

router.post('/', InterestedClientsController.create);
router.get('/', InterestedClientsController.getAll);
router.get('/assigned', InterestedClientsController.getAssigned);
router.post('/:id/assign', InterestedClientsController.assign);

export default router;
