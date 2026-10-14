// src/modules/field-visits/mobile/fieldVisitsMobile.routes.ts
import { Router } from 'express';
import type { Request, Response, NextFunction } from 'express';
import { FieldVisitsService } from '../fieldVisits.service.js';
import { CreateFieldVisitSchema } from '../dto/fieldVisit.dto.js';
import { requireAuth } from '../../../middleware/jwtAuth.js';
import { uploadFieldVisitImage, processAndSaveImage } from '../../../shared/utils/imageUpload.js';

const router = Router();

// Apply authentication to all routes
router.use(requireAuth);

// Create field visit (Field Agent and Senior only)
export async function createFieldVisitHandler(req: Request, res: Response, next: NextFunction) {
  try {
    const userId = req.user?.id;
    const userRole = req.user?.role;
    
    if (!userId) {
      return res.status(401).json({ error: 'Unauthorized' });
    }

    // Only FIELD_AGENT and SENIOR can create field visits
    if (userRole !== 'FIELD_AGENT' && userRole !== 'SENIOR') {
      return res.status(403).json({ error: 'Only Field Agents and Seniors can create field visits' });
    }

    // Parse and validate input
    const input = CreateFieldVisitSchema.parse(req.body);

    // Process image if uploaded
    let imagePath: string | undefined;
    if (req.file) {
      // Generate a temporary ID (will be replaced with actual field visit ID)
      const tempId = `temp_${Date.now()}`;
      imagePath = await processAndSaveImage(req.file.buffer, tempId, 'avif');
    }

    // Create field visit
    const fieldVisit = await FieldVisitsService.createFieldVisit(input, userId, imagePath);

    // If image was processed, rename it with actual field visit ID
    if (imagePath && req.file) {
      const newImagePath = await processAndSaveImage(req.file.buffer, fieldVisit.id, 'avif');
      // Update the field visit with correct image path
      await FieldVisitsService.updateFieldVisit(fieldVisit.id, {
        ...input,
        // Note: imagePath is not in CreateFieldVisitInput, so we'll handle this separately
      });
      // For now, return with correct path (will be handled in service update later)
      fieldVisit.imagePath = newImagePath;
    }

    res.status(201).json({ fieldVisit });
  } catch (error) {
    console.error('Create field visit error:', error);
    next(error);
  }
}

// Get my field visits (as agent)
export async function getMyFieldVisitsHandler(req: Request, res: Response, next: NextFunction) {
  try {
    const userId = req.user?.id;
    
    if (!userId) {
      return res.status(401).json({ error: 'Unauthorized' });
    }

    const fieldVisits = await FieldVisitsService.getFieldVisitsByUser(userId);
    res.json({ fieldVisits });
  } catch (error) {
    next(error);
  }
}

// Get specific field visit by ID
export async function getFieldVisitByIdHandler(req: Request, res: Response, next: NextFunction) {
  try {
    const { id } = req.params;
    const userId = req.user?.id;
    
    if (!userId) {
      return res.status(401).json({ error: 'Unauthorized' });
    }

    if (!id) {
      return res.status(400).json({ error: 'Visit ID is required' });
    }

    const fieldVisit = await FieldVisitsService.getFieldVisitById(id);

    // Only allow agents to view their own visits (supervisors can view all via web panel)
    if (fieldVisit.agentId !== userId && req.user?.role !== 'SUPERVISOR') {
      return res.status(403).json({ error: 'Access denied' });
    }

    res.json({ fieldVisit });
  } catch (error) {
    next(error);
  }
}

// Routes
router.post('/', uploadFieldVisitImage.single('image'), createFieldVisitHandler);
router.get('/my-visits', getMyFieldVisitsHandler);
router.get('/:id', getFieldVisitByIdHandler);

export default router;
