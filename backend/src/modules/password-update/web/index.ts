import { Router } from 'express';
import { AdminPasswordController } from './admin-password.controller.js';
import { UserPasswordController } from './user-password.controller.js';
import { AdminPasswordService } from './admin-password.service.js';
import { UserPasswordService } from './user-password.service.js';
import { PrismaClient } from '@prisma/client';
import { jwtAuth, requireWebAdmin } from '../../../middleware/jwtAuth.js';

export function setupPasswordRoutes(prisma: PrismaClient): Router {
  const router = Router();
  
  // Setup services and controllers
  const adminPasswordService = new AdminPasswordService(prisma);
  const adminPasswordController = new AdminPasswordController(adminPasswordService);
  
  const userPasswordService = new UserPasswordService(prisma);
  const userPasswordController = new UserPasswordController(userPasswordService);
  
  // Admin password update route
  router.post('/admin/update', jwtAuth, async (req, res) => {
    // Check if user is authenticated and is admin
    if (!req.user || req.user.role !== 'ADMIN') {
      return res.status(403).json({ message: 'Unauthorized: Admin access required' });
    }
    await adminPasswordController.updateAdminPassword(req, res);
  });
  
  // User password update route
  router.post('/user/update', jwtAuth, async (req, res) => {
    // Check if user is authenticated and is admin
    if (!req.user || req.user.role !== 'ADMIN') {
      return res.status(403).json({ message: 'Unauthorized: Admin access required' });
    }
    await userPasswordController.updateUserPassword(req, res);
  });
  
  // Get users list for admin
  router.get('/users', jwtAuth, async (req, res) => {
    // Check if user is authenticated and is admin
    if (!req.user || req.user.role !== 'ADMIN') {
      return res.status(403).json({ message: 'Unauthorized: Admin access required' });
    }
    await userPasswordController.getUsers(req, res);
  });
  
  return router;
}
