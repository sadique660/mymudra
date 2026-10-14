import { Router } from 'express';
import { requireAuth, requireWebAdmin } from '../../../middleware/jwtAuth.js';
import type { Request, Response, NextFunction } from 'express';
import { verify } from 'argon2';
import { AuthService } from '../auth.service.js';
import { prisma } from '../../../shared/utils/prismaClient.js';
import { ENV } from '../../../config/env.js';

const router = Router();

async function loginWebHandler(req: Request, res: Response, next: NextFunction) {
  try {
    const { email, password } = req.body;
    if (!email || !password) {
      return res.status(400).json({ error: 'Email and password required' });
    }

    const userWithHash = await prisma.user.findUnique({
      where: { email },
      select: {
        id: true,
        email: true,
        name: true,
        phone: true,
        passwordHash: true,
        roleId: true,
        isActive: true,
        isDeleted: true,
        workLocationId: true,
        createdAt: true,
        updatedAt: true,
        profileImagePath: true,
        role: { select: { id: true, name: true } },
        workLocation: { select: { id: true, name: true } },
      },
    });

    if (!userWithHash || userWithHash.isDeleted) {
      return res.status(401).json({ error: 'Invalid email or password' });
    }

    if (!userWithHash.isActive) {
      return res.status(401).json({ error: 'Account is deactivated' });
    }

    // Verify password
    const isValidPassword = await verify(userWithHash.passwordHash, password);
    if (!isValidPassword) {
      return res.status(401).json({ error: 'Invalid email or password' });
    }

    // Check if user has ADMIN role (web access only for admins)
    if (userWithHash.role?.name !== 'ADMIN') {
      return res.status(403).json({ error: 'Web access is restricted to administrators only' });
    }

    // Generate and store access token
    const { accessToken, expiresAt } = await AuthService.generateAccessToken(userWithHash.id);

    const responseData = {
      accessToken,
      expiresAt: expiresAt.toISOString(),
      expiresIn: ENV.ACCESS_TOKEN_EXPIRES_IN,
      user: {
        id: userWithHash.id,
        email: userWithHash.email,
        name: userWithHash.name,
        phone: userWithHash.phone,
        role: userWithHash.role.name,
        roles: [userWithHash.role.name],
        roleId: userWithHash.roleId,
        workLocationId: userWithHash.workLocationId,
        workLocation: userWithHash.workLocation,
        isActive: userWithHash.isActive,
        createdAt: userWithHash.createdAt.toISOString(),
        updatedAt: userWithHash.updatedAt.toISOString(),
        profileImagePath: userWithHash.profileImagePath,
      },
    };

    res.json(responseData);
  } catch (error) {
    next(error);
  }
}


async function logoutHandler(req: Request, res: Response, next: NextFunction) {
  try {
    const userId = req.user?.id;
    if (userId) {
      await AuthService.revokeAccessToken(userId);
    }
    res.json({ message: 'Logged out successfully' });
  } catch (error) {
    next(error);
  }
}


// Staff login route for non-admin web users (e.g. SUPERVISOR, TELECALLER, SENIOR)
async function loginStaffHandler(req: Request, res: Response, next: NextFunction) {
  try {
    const { email, password } = req.body;
    if (!email || !password) {
      return res.status(400).json({ error: 'Email and password required' });
    }

    const userWithHash = await prisma.user.findUnique({
      where: { email },
      select: {
        id: true,
        email: true,
        name: true,
        phone: true,
        passwordHash: true,
        roleId: true,
        isActive: true,
        isDeleted: true,
        workLocationId: true,
        createdAt: true,
        updatedAt: true,
        profileImagePath: true,
        role: { select: { id: true, name: true } },
        workLocation: { select: { id: true, name: true } },
      },
    });

    if (!userWithHash || userWithHash.isDeleted) {
      return res.status(401).json({ error: 'Invalid email or password' });
    }

    if (!userWithHash.isActive) {
      return res.status(401).json({ error: 'Account is deactivated' });
    }

    // Verify password
    const isValidPassword = await verify(userWithHash.passwordHash, password);
    if (!isValidPassword) {
      return res.status(401).json({ error: 'Invalid email or password' });
    }

    // Allow only specific staff roles for this login route
    const allowedStaffRoles = ['SUPERVISOR', 'TELECALLER', 'SENIOR'];
    const userRoleName = userWithHash.role?.name;

    if (!userRoleName || !allowedStaffRoles.includes(userRoleName)) {
      return res.status(403).json({ error: 'Staff web access is restricted to supervisors and telecallers' });
    }

    // Generate and store access token
    const { accessToken, expiresAt } = await AuthService.generateAccessToken(userWithHash.id);

    const responseData = {
      accessToken,
      expiresAt: expiresAt.toISOString(),
      expiresIn: ENV.ACCESS_TOKEN_EXPIRES_IN,
      user: {
        id: userWithHash.id,
        email: userWithHash.email,
        name: userWithHash.name,
        phone: userWithHash.phone,
        role: userRoleName,
        roles: [userRoleName],
        roleId: userWithHash.roleId,
        workLocationId: userWithHash.workLocationId,
        workLocation: userWithHash.workLocation,
        isActive: userWithHash.isActive,
        createdAt: userWithHash.createdAt.toISOString(),
        updatedAt: userWithHash.updatedAt.toISOString(),
        // Cast to any here to avoid issues if Prisma types are slightly behind schema
        profileImagePath: (userWithHash as any).profileImagePath,
      },
    };

    res.json(responseData);
  } catch (error) {
    next(error);
  }
}

// Public routes
router.post('/login/web', loginWebHandler);
router.post('/login/staff', loginStaffHandler);

// Protected routes (any authenticated web user)
router.post('/logout', requireAuth, logoutHandler);

export default router;
