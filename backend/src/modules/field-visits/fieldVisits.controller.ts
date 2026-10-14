import type { Request, Response, NextFunction } from 'express';
import { FieldVisitsService } from './fieldVisits.service.js';
import { CreateFieldVisitSchema } from './dto/fieldVisit.dto.js';

export async function createFieldVisitHandler(req: Request, res: Response, next: NextFunction) {
  try {
    const input = CreateFieldVisitSchema.parse(req.body);
    const userId = req.user?.id;
    if (!userId) return res.status(401).json({ error: 'Unauthorized' });

    const visit = await FieldVisitsService.createFieldVisit(input, userId);
    res.status(201).json({ visit });
  } catch (error) {
    next(error);
  }
}

export async function getMyFieldVisitsHandler(req: Request, res: Response, next: NextFunction) {
  try {
    const userId = req.user?.id;
    if (!userId) return res.status(401).json({ error: 'Unauthorized' });

    const visits = await FieldVisitsService.getFieldVisitsByUser(userId);
    res.json({ visits });
  } catch (error) {
    next(error);
  }
}

export async function getFieldVisitHandler(req: Request, res: Response, next: NextFunction) {
  try {
    const { id } = req.params;
    if (!id) return res.status(400).json({ error: 'ID required' });
    const visit = await FieldVisitsService.getFieldVisitById(id);
    res.json({ visit });
  } catch (error) {
    next(error);
  }
}

export async function updateFieldVisitHandler(req: Request, res: Response, next: NextFunction) {
  try {
    const { id } = req.params;
    if (!id) return res.status(400).json({ error: 'ID required' });
    const updates = req.body; // Partial validation later
    const visit = await FieldVisitsService.updateFieldVisit(id, updates);
    res.json({ visit });
  } catch (error) {
    next(error);
  }
}
