import type { Request, Response, NextFunction } from 'express';
import { AuthService } from '../modules/auth/auth.service.js';
import { UsersService } from '../modules/users/users.service.js';
import { prisma } from '../shared/utils/prismaClient.js';

declare global {
  namespace Express {
    interface Request {
      user?: { id: string; name?: string; role?: string };
    }
  }
}

export const jwtAuth = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const authHeader = req.headers.authorization;
    const token = authHeader?.startsWith('Bearer ') ? authHeader.substring(7) : null;

    if (!token) {
      return res.status(401).json({ error: 'Access token required' });
    }

    // Verify token (includes database validation)
    const user = await AuthService.verifyAccessToken(token);
    
    // Fetch user name and role from database
    const userWithDetails = await prisma.user.findUnique({
      where: { id: user.userId },
      select: { 
        id: true, 
        name: true, 
        email: true,
        role: { select: { name: true } },
      },
    });
    
    req.user = { 
      id: user.userId,
      name: userWithDetails?.name || userWithDetails?.email || 'Unknown User',
      ...(userWithDetails?.role?.name && { role: userWithDetails.role.name }),
    };

    next();
  } catch (error) {
    return res.status(401).json({ error: 'Invalid or expired access token' });
  }
};

export const requireAuth = jwtAuth;

// Middleware for web routes - requires ADMIN role
export const requireWebAdmin = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const authHeader = req.headers.authorization;
    const token = authHeader?.startsWith('Bearer ') ? authHeader.substring(7) : null;

    if (!token) {
      return res.status(401).json({ error: 'Access token required' });
    }

    // Verify token (includes database validation)
    const user = await AuthService.verifyAccessToken(token);
    
    // Fetch user with role
    const userWithRole = await prisma.user.findUnique({
      where: { id: user.userId },
      select: {
        id: true,
        isActive: true,
        isDeleted: true,
        role: { select: { name: true } },
      },
    });

    if (!userWithRole || userWithRole.isDeleted || !userWithRole.isActive) {
      return res.status(401).json({ error: 'User not found or inactive' });
    }

    // Check for ADMIN role
    if (userWithRole.role?.name !== 'ADMIN') {
      return res.status(403).json({ error: 'Admin access required for web routes' });
    }

    req.user = { id: user.userId, role: userWithRole.role.name };
    next();
  } catch (error) {
    return res.status(401).json({ error: 'Invalid or expired access token' });
  }
};

export const requireRole = (allowedRoles: string[]) => {
  return async (req: Request, res: Response, next: NextFunction) => {
    if (!req.user) {
      return res.status(401).json({ error: 'Authentication required' });
    }

    try {
      const user = await UsersService.getUserByIdWithRole(req.user.id);
      if (!user || !user.roles || !allowedRoles.some(role => user.roles.includes(role))) {
        return res.status(403).json({ error: 'Insufficient permissions' });
      }

      next();
    } catch (error) {
      return res.status(500).json({ error: 'Authorization check failed' });
    }
  };
};
