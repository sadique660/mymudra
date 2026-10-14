import type { Request, Response, NextFunction } from 'express';
import { ImportsService } from './imports.service.js';
import { ImportLeadsSchema } from './dto/importLeads.dto.js';

export async function importLeadsHandler(req: Request, res: Response, next: NextFunction) {
  try {
    const input = ImportLeadsSchema.parse(req.body);
    const userId = req.user?.id;
    if (!userId) return res.status(401).json({ error: 'Unauthorized' });

    const results = await ImportsService.importLeads(input, userId);
    res.json({ results });
  } catch (error) {
    next(error);
  }
}
