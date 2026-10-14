// src/modules/gallery/web/routes.ts
import { Router } from 'express';
import type { Request, Response, NextFunction } from 'express';
import path from 'path';
import fs from 'fs/promises';
import sharp from 'sharp';
import { requireAuth } from '../../../middleware/jwtAuth.js';
import { uploadGalleryMedia } from '../../../shared/utils/imageUpload.js';
import { GalleryService } from '../gallery.service.js';
import { logger } from '../../../shared/utils/logger.js';

const router = Router();

// Public read routes
router.get('/', async (req: Request, res: Response, next: NextFunction) => {
  try {
    const limitParam = req.query.limit;
    const pageParam = req.query.page;
    const pageSizeParam = req.query.pageSize;

    const limit = typeof limitParam === 'string' ? Number(limitParam) : undefined;
    const page = typeof pageParam === 'string' ? Number(pageParam) : undefined;
    const pageSize = typeof pageSizeParam === 'string' ? Number(pageSizeParam) : undefined;

    if (limit && !page && !pageSize) {
      const items = await GalleryService.getLatest(limit);
      return res.json({ items });
    }

    const options: { page?: number; pageSize?: number } = {};
    if (page !== undefined && !Number.isNaN(page)) {
      options.page = page;
    }
    if (pageSize !== undefined && !Number.isNaN(pageSize)) {
      options.pageSize = pageSize;
    }

    const result = await GalleryService.getAll(options);
    return res.json(result);
  } catch (error) {
    next(error);
  }
});

// Admin-only upload route
router.post(
  '/',
  requireAuth,
  uploadGalleryMedia.fields([
    { name: 'file', maxCount: 1 },
    { name: 'thumbnail', maxCount: 1 },
  ]),
  async (req: Request, res: Response, next: NextFunction) => {
    try {
      const userRole = (req.user as any)?.role;
      if (userRole !== 'ADMIN') {
        return res.status(403).json({ error: 'Only admins can upload gallery items' });
      }

      const { type, title } = req.body as { type?: string; title?: string };
      if (!type || (type !== 'IMAGE' && type !== 'VIDEO')) {
        return res.status(400).json({ error: 'type must be IMAGE or VIDEO' });
      }
      if (!title) {
        return res.status(400).json({ error: 'title is required' });
      }

      const files = req.files as Record<string, Express.Multer.File[]> | undefined;
      const mainFile = files?.file?.[0];
      const thumbFile = files?.thumbnail?.[0];

      if (!mainFile) {
        return res.status(400).json({ error: 'file is required' });
      }

      const now = new Date();
      const year = now.getFullYear();
      const month = String(now.getMonth() + 1).padStart(2, '0');
      const baseDir = path.join(process.cwd(), 'uploads', 'gallery', String(year), month);
      await fs.mkdir(baseDir, { recursive: true });

      const timestamp = Date.now();

      const mainExt = path.extname(mainFile.originalname) || '';
      const mainName = `${timestamp}-main${mainExt}`;
      const mainRel = path.join('gallery', String(year), month, mainName).replace(/\\/g, '/');
      const mainFull = path.join(process.cwd(), 'uploads', mainRel);
      await fs.writeFile(mainFull, mainFile.buffer);

      let thumbRel: string;
      if (thumbFile) {
        const thumbExt = path.extname(thumbFile.originalname) || '';
        const thumbName = `${timestamp}-thumb${thumbExt}`;
        thumbRel = path.join('gallery', String(year), month, thumbName).replace(/\\/g, '/');
        const thumbFull = path.join(process.cwd(), 'uploads', thumbRel);
        await fs.writeFile(thumbFull, thumbFile.buffer);
      } else if (mainFile.mimetype.startsWith('image/')) {
        const thumbName = `${timestamp}-thumb.webp`;
        thumbRel = path.join('gallery', String(year), month, thumbName).replace(/\\/g, '/');
        const thumbFull = path.join(process.cwd(), 'uploads', thumbRel);
        await sharp(mainFile.buffer)
          .rotate()
          .resize(400, 400, { fit: 'inside', withoutEnlargement: true })
          .webp({ quality: 80, effort: 4 })
          .toFile(thumbFull);
      } else {
        thumbRel = mainRel;
      }

      const item = await GalleryService.createItem({
        type: type as 'IMAGE' | 'VIDEO',
        title,
        filePath: mainRel,
        thumbnailPath: thumbRel,
      });

      logger.info({ id: item.id }, 'Gallery item uploaded');
      return res.status(201).json({ item });
    } catch (error) {
      next(error);
    }
  },
);

// Admin-only list route (includes option to see inactive items)
router.get(
  '/admin',
  requireAuth,
  async (req: Request, res: Response, next: NextFunction) => {
    try {
      const userRole = (req.user as any)?.role;
      if (userRole !== 'ADMIN') {
        return res.status(403).json({ error: 'Only admins can view gallery items' });
      }

      const pageParam = req.query.page;
      const pageSizeParam = req.query.pageSize;
      const includeInactiveParam = req.query.includeInactive;

      const page = typeof pageParam === 'string' ? Number(pageParam) : undefined;
      const pageSize = typeof pageSizeParam === 'string' ? Number(pageSizeParam) : undefined;
      const includeInactive =
        typeof includeInactiveParam === 'string'
          ? includeInactiveParam === 'true' || includeInactiveParam === '1'
          : false;

      const options: { page?: number; pageSize?: number; includeInactive?: boolean } = {};
      if (page !== undefined && !Number.isNaN(page)) options.page = page;
      if (pageSize !== undefined && !Number.isNaN(pageSize)) options.pageSize = pageSize;
      if (includeInactive) options.includeInactive = true;

      const result = await GalleryService.getAllForAdmin(options);
      return res.json(result);
    } catch (error) {
      next(error);
    }
  },
);

// Admin-only update route (title / isActive)
router.patch(
  '/:id',
  requireAuth,
  async (req: Request, res: Response, next: NextFunction) => {
    try {
      const userRole = (req.user as any)?.role;
      if (userRole !== 'ADMIN') {
        return res.status(403).json({ error: 'Only admins can update gallery items' });
      }

      const { id } = req.params as { id?: string };
      if (!id) {
        return res.status(400).json({ error: 'id is required' });
      }
      const { title, isActive } = req.body as { title?: string; isActive?: boolean };

      const data: { title?: string; isActive?: boolean } = {};
      if (typeof title === 'string') {
        const trimmed = title.trim();
        if (!trimmed) {
          return res.status(400).json({ error: 'title cannot be empty' });
        }
        data.title = trimmed;
      }
      if (typeof isActive === 'boolean') {
        data.isActive = isActive;
      }

      if (Object.keys(data).length === 0) {
        return res.status(400).json({ error: 'No fields to update' });
      }

      const item = await GalleryService.updateItem(id, data);
      return res.json({ item });
    } catch (error: any) {
      if (error?.code === 'P2025') {
        return res.status(404).json({ error: 'Gallery item not found' });
      }
      next(error);
    }
  },
);

// Admin-only hard delete route (remove DB row and files)
router.delete(
  '/:id',
  requireAuth,
  async (req: Request, res: Response, next: NextFunction) => {
    try {
      const userRole = (req.user as any)?.role;
      if (userRole !== 'ADMIN') {
        return res.status(403).json({ error: 'Only admins can delete gallery items' });
      }

      const { id } = req.params as { id?: string };
      if (!id) {
        return res.status(400).json({ error: 'id is required' });
      }

      const item = await GalleryService.deleteItem(id);
      if (!item) {
        return res.status(404).json({ error: 'Gallery item not found' });
      }

      const uploadsBase = path.join(process.cwd(), 'uploads');

      const filePaths = [item.filePath, item.thumbnailPath]
        .filter(Boolean)
        .map((relPath) => path.join(uploadsBase, relPath).replace(/\\/g, '/'));

      await Promise.all(
        filePaths.map(async (fullPath) => {
          try {
            await fs.unlink(fullPath);
          } catch (err: any) {
            if (err?.code !== 'ENOENT') {
              logger.warn({ err, fullPath }, 'Failed to delete gallery file');
            }
          }
        }),
      );

      return res.status(204).send();
    } catch (error) {
      next(error);
    }
  },
);

export default router;
