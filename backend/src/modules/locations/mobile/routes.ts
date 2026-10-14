import type { Request, Response, NextFunction } from 'express';
import { LocationsService } from '../locations.service.js';
import { CreateLocationSchema, UpdateLocationSchema } from '../dto/location.dto.js';

export async function createLocationHandler(req: Request, res: Response, next: NextFunction) {
  try {
    const input = CreateLocationSchema.parse(req.body);
    const location = await LocationsService.createLocation(input);
    res.status(201).json({ location });
  } catch (error) {
    next(error);
  }
}

export async function getLocationsHandler(req: Request, res: Response, next: NextFunction) {
  try {
    const { type, skip, take } = req.query;
    const locations = await LocationsService.getLocations(type as string, skip ? Number(skip) : undefined, take ? Number(take) : undefined);
    res.json({ items: locations });
  } catch (error) {
    next(error);
  }
}

export async function getLocationHandler(req: Request, res: Response, next: NextFunction) {
  try {
    const { id } = req.params;
    if (!id) return res.status(400).json({ error: 'ID required' });
    const location = await LocationsService.getLocationById(id);
    res.json({ location });
  } catch (error) {
    next(error);
  }
}

export async function updateLocationHandler(req: Request, res: Response, next: NextFunction) {
  try {
    const { id } = req.params;
    if (!id) return res.status(400).json({ error: 'ID required' });
    const input = UpdateLocationSchema.parse(req.body);
    const location = await LocationsService.updateLocation(id, input);
    res.json({ location });
  } catch (error) {
    next(error);
  }
}

export async function deleteLocationHandler(req: Request, res: Response, next: NextFunction) {
  try {
    const { id } = req.params;
    if (!id) return res.status(400).json({ error: 'ID required' });
    await LocationsService.deleteLocation(id);
    res.status(204).send();
  } catch (error) {
    next(error);
  }
}

export async function toggleLocationActiveHandler(req: Request, res: Response, next: NextFunction) {
  try {
    const { id } = req.params;
    if (!id) return res.status(400).json({ error: 'ID required' });
    const location = await LocationsService.toggleLocationActive(id);
    res.json({ location });
  } catch (error) {
    next(error);
  }
}

export async function getLocationsByParentHandler(req: Request, res: Response, next: NextFunction) {
  try {
    const { parentId } = req.params;
    if (!parentId) return res.status(400).json({ error: 'Parent ID required' });
    const locations = await LocationsService.getLocationsByParent(parentId);
    res.json({ items: locations });
  } catch (error) {
    next(error);
  }
}

import { Router } from 'express';
import { requireAuth, requireRole } from '../../../middleware/jwtAuth.js';

const router = Router();

// All routes require auth
router.use(requireAuth);

router.post('/', requireRole(['ADMIN']), createLocationHandler);
router.get('/', getLocationsHandler);
router.get('/:id', getLocationHandler);
router.put('/:id', requireRole(['ADMIN']), updateLocationHandler);
router.patch('/:id/toggle-active', toggleLocationActiveHandler);
router.delete('/:id', requireRole(['ADMIN']), deleteLocationHandler);
router.get('/parent/:parentId', getLocationsByParentHandler);

export default router;
