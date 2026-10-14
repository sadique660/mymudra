import { Router } from 'express';
import { requireAuth } from '../../middleware/jwtAuth.js';
import type { Request, Response, NextFunction } from 'express';
import { WorkLocationsService } from './workLocations.service.js';
import { CreateWorkLocationSchema } from './dto/workLocation.dto.js';

async function createWorkLocationHandler(req: Request, res: Response, next: NextFunction) {
  try {
    const input = CreateWorkLocationSchema.parse(req.body);
    const location = await WorkLocationsService.createWorkLocation(input);
    res.status(201).json({ location });
  } catch (error) {
    next(error);
  }
}

async function getWorkLocationsHandler(req: Request, res: Response, next: NextFunction) {
  try {
    const locations = await WorkLocationsService.getWorkLocations();
    res.json({ locations });
  } catch (error) {
    next(error);
  }
}

async function getWorkLocationHandler(req: Request, res: Response, next: NextFunction) {
  try {
    const { id } = req.params;
    if (!id) return res.status(400).json({ error: 'ID required' });
    const location = await WorkLocationsService.getWorkLocationById(id);
    res.json({ location });
  } catch (error) {
    next(error);
  }
}

async function updateWorkLocationHandler(req: Request, res: Response, next: NextFunction) {
  try {
    const { id } = req.params;
    if (!id) return res.status(400).json({ error: 'ID required' });
    const updates = req.body; // Partial validation later
    const location = await WorkLocationsService.updateWorkLocation(id, updates);
    res.json({ location });
  } catch (error) {
    next(error);
  }
}

async function deleteWorkLocationHandler(req: Request, res: Response, next: NextFunction) {
  try {
    const { id } = req.params;
    if (!id) return res.status(400).json({ error: 'ID required' });
    await WorkLocationsService.deleteWorkLocation(id);
    res.status(204).send();
  } catch (error) {
    next(error);
  }
}

// async function assignManagerHandler(req: Request, res: Response, next: NextFunction) {
//   try {
//     const { id } = req.params;
//     const { managerId } = req.body;
//     if (!id || !managerId) return res.status(400).json({ error: 'ID and managerId required' });
//     const location = await WorkLocationsService.assignManager(id, managerId);
//     res.json({ location });
//   } catch (error) {
//     next(error);
//   }
// }

const router = Router();

// All routes require auth
router.use(requireAuth);

router.post('/', createWorkLocationHandler);
router.get('/', getWorkLocationsHandler);
router.get('/:id', getWorkLocationHandler);
router.put('/:id', updateWorkLocationHandler);
router.delete('/:id', deleteWorkLocationHandler);
// router.put('/:id/assign-manager', assignManagerHandler);

export default router;
