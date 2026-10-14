import type { Request, Response, NextFunction } from 'express';
import { verify } from 'argon2';
import { AuthService } from '../auth.service.js';
import { prisma } from '../../../shared/utils/prismaClient.js';
import { ENV } from '../../../config/env.js';

export async function loginWebHandler(req: Request, res: Response, next: NextFunction) {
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
        passwordHash: true,
        roleId: true,
        isActive: true,
        isDeleted: true,
        role: { select: { name: true } },
      },
    });

    if (!userWithHash || userWithHash.isDeleted) {
      return res.status(401).json({ error: 'Invalid email' });
    }

    if (!userWithHash.isActive) {
      return res.status(401).json({ error: 'Account is deactivated' });
    }

    const isValidPassword = await verify(userWithHash.passwordHash, password);
    if (!isValidPassword) {
      return res.status(401).json({ error: 'Invalid password' });
    }

    const { accessToken, expiresAt } = await AuthService.generateTokens(userWithHash.id);

    const responseData = {
      accessToken,
      expiresAt,
      expiresIn: ENV.ACCESS_TOKEN_EXPIRES_IN,
      user: {
        id: userWithHash.id,
        email: userWithHash.email,
        role: userWithHash.role?.name || 'ADMIN',
      },
    };

    res.json(responseData);
  } catch (error) {
    next(error);
  }
}

export async function loginMobileHandler(req: Request, res: Response, next: NextFunction) {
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

    const isValidPassword = await verify(userWithHash.passwordHash, password);
    if (!isValidPassword) {
      return res.status(401).json({ error: 'Invalid email or password' });
    }

    const { accessToken, expiresAt } = await AuthService.generateTokens(userWithHash.id);

    res.json({
      accessToken,
      expiresAt: expiresAt.toISOString(),
      expiresIn: ENV.ACCESS_TOKEN_EXPIRES_IN,
      user: {
        id: userWithHash.id,
        email: userWithHash.email,
        name: userWithHash.name,
        phone: userWithHash.phone,
        role: userWithHash.role?.name || 'FIELD_AGENT',
        roleId: userWithHash.roleId,
        workLocationId: userWithHash.workLocationId,
        workLocation: userWithHash.workLocation,
        isActive: userWithHash.isActive,
        profileImagePath: userWithHash.profileImagePath,
      },
    });
  } catch (error) {
    next(error);
  }
}

// Refresh handler removed - using access token-only authentication

export async function logoutHandler(req: Request, res: Response, next: NextFunction) {
  try {
    const userId = req.user?.id;
    if (userId) {
      // Clear the access token from the user record
      await AuthService.revokeAccessToken(userId);
    }

    res.json({ message: 'Logged out successfully' });
  } catch (error) {
    next(error);
  }
}

export async function logoutAllHandler(req: Request, res: Response, next: NextFunction) {
  try {
    const userId = req.user?.id;
    if (!userId) {
      return res.status(401).json({ error: 'Unauthorized' });
    }

    // Clear the access token from the user record
    await AuthService.revokeAccessToken(userId);
    res.json({ message: 'Logged out successfully' });
  } catch (error) {
    next(error);
  }
}

export async function revokeAllHandler(req: Request, res: Response, next: NextFunction) {
  try {
    const userId = req.user?.id;
    if (!userId) {
      return res.status(401).json({ error: 'Unauthorized' });
    }

    // Check if user is admin
    const user = await prisma.user.findUnique({
      where: { id: userId },
      select: { role: { select: { name: true } } },
    });

    if (user?.role.name !== 'ADMIN') {
      return res.status(403).json({ error: 'Admin access required' });
    }

    // Clear all user access tokens
    await prisma.user.updateMany({
      data: { accessToken: null },
    });
    res.json({ message: 'All access tokens revoked successfully' });
  } catch (error) {
    next(error);
  }
}

import { Router } from 'express';
import { requireAuth } from '../../../middleware/jwtAuth.js';

const router = Router();

// Public routes
router.post('/login/web', loginWebHandler);
router.post('/login/mobile', loginMobileHandler);

// Protected routes
router.post('/logout', requireAuth, logoutHandler);
router.post('/logout/all', requireAuth, logoutAllHandler);
router.post('/revoke/all', requireAuth, revokeAllHandler);

export default router;
