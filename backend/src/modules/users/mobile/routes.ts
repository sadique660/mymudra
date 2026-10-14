import type { Request, Response, NextFunction } from 'express';
import { Router } from 'express';
import { UsersService } from '../users.service.js';
import { CreateUserSchema, MobileChangePasswordSchema } from '../dto/createUser.dto.js';
import { uploadProfileImage, processAndSaveProfileImage } from '../../../shared/utils/imageUpload.js';
import { requireAuth, requireRole } from '../../../middleware/jwtAuth.js';

export async function getCurrentUserHandler(req: Request, res: Response, next: NextFunction) {
  try {
    const userId = req.user?.id;
    if (!userId) {
      return res.status(401).json({ error: 'Unauthorized' });
    }

    const user = await UsersService.getUserByIdWithRole(userId);
    if (!user) {
      return res.status(404).json({ error: 'User not found' });
    }

    res.json({ user });
  } catch (error) {
    next(error);
  }
}

export async function createUserHandler(req: Request, res: Response, next: NextFunction) {
  try {
    const input = CreateUserSchema.parse(req.body);
    const result = await UsersService.createUser(input);
    res.status(201).json(result);
  } catch (error) {
    next(error);
  }
}

export async function listUsersHandler(req: Request, res: Response, next: NextFunction) {
  try {
    const users = await UsersService.getAllUsers();
    res.json({ items: users });
  } catch (error) {
    next(error);
  }
}

export async function updateUserHandler(req: Request, res: Response, next: NextFunction) {
  try {
    const { id } = req.params;
    const updates = req.body;
    if (!id) return res.status(400).json({ error: 'ID required' });
    const user = await UsersService.updateUser(id, updates);
    res.json({ user });
  } catch (error) {
    next(error);
  }
}

export async function deleteUserHandler(req: Request, res: Response, next: NextFunction) {
  try {
    const { id } = req.params;
    if (!id) return res.status(400).json({ error: 'ID required' });
    await UsersService.deleteUser(id);
    res.status(204).send();
  } catch (error) {
    next(error);
  }
}

export async function changeUserStatusHandler(req: Request, res: Response, next: NextFunction) {
  try {
    const { id } = req.params;
    const { isActive } = req.body;
    if (!id) return res.status(400).json({ error: 'ID required' });
    const user = await UsersService.changeUserStatus(id, isActive);
    res.json({ user });
  } catch (error) {
    next(error);
  }
}

export async function getTelecallersHandler(req: Request, res: Response, next: NextFunction) {
  try {
    const telecallers = await UsersService.getUsersByRole('TELECALLER');
    res.json({ items: telecallers });
  } catch (error) {
    next(error);
  }
}

export async function getSeniorsHandler(req: Request, res: Response, next: NextFunction) {
  try {
    const seniors = await UsersService.getUsersByRole('SENIOR');
    res.json({ items: seniors });
  } catch (error) {
    next(error);
  }
}

export async function assignRoleHandler(req: Request, res: Response, next: NextFunction) {
  try {
    const { id } = req.params;
    const { roleName } = req.body;
    if (!id || !roleName) return res.status(400).json({ error: 'ID and roleName required' });
    const user = await UsersService.assignRole(id, roleName);
    res.json({ user });
  } catch (error) {
    next(error);
  }
}

export async function getRolesHandler(req: Request, res: Response, next: NextFunction) {
  try {
    const roles = await UsersService.getAllRoles();
    res.json({ items: roles });
  } catch (error) {
    next(error);
  }
}

async function changePasswordHandler(req: Request, res: Response, next: NextFunction) {
  try {
    const userId = req.user?.id;
    if (!userId) {
      return res.status(401).json({ error: 'Unauthorized' });
    }

    const input = MobileChangePasswordSchema.parse(req.body);
    const user = await UsersService.changePassword(userId, input.newPassword);
    res.json({ user });
  } catch (error) {
    next(error);
  }
}

const router = Router();

// All routes require auth
router.use(requireAuth);

// Protected routes
router.get('/me', getCurrentUserHandler);

// Admin only
router.post('/', requireRole(['ADMIN']), createUserHandler);
router.get('/', requireRole(['ADMIN']), listUsersHandler);
router.put('/:id', requireRole(['ADMIN']), updateUserHandler);
router.delete('/:id', requireRole(['ADMIN']), deleteUserHandler);
router.patch('/:id/status', requireRole(['ADMIN']), changeUserStatusHandler);

// Public routes for lead assignment
router.get('/telecallers', getTelecallersHandler);
router.get('/seniors', getSeniorsHandler);

// Role management
router.post('/:id/assign-role', requireRole(['ADMIN']), assignRoleHandler);
router.get('/roles', requireRole(['ADMIN']), getRolesHandler);

// Password management for authenticated users
router.patch('/password', changePasswordHandler);

// Upload profile picture for current user
router.post(
  '/profile-picture',
  uploadProfileImage.single('image'),
  async (req: Request, res: Response, next: NextFunction) => {
    try {
      const userId = req.user?.id;
      if (!userId) {
        return res.status(401).json({ error: 'Unauthorized' });
      }

      if (!req.file) {
        return res.status(400).json({ error: 'Image file is required' });
      }

      const imagePath = await processAndSaveProfileImage(req.file.buffer, userId, 'webp');
      const user = await UsersService.updateProfileImage(userId, imagePath);
      res.json({ user });
    } catch (error) {
      next(error);
    }
  },
);

export default router;
