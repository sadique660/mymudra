import { SignJWT, jwtVerify } from 'jose';
import { ENV } from '../../config/env.js';
import { prisma } from '../../shared/utils/prismaClient.js';
import { getISTDate } from '../../shared/utils/timezone.js';

class AuthService {
  private static readonly ACCESS_TOKEN_SECRET = new TextEncoder().encode(ENV.JWT_SECRET);
  private static readonly ACCESS_TOKEN_EXPIRY = ENV.ACCESS_TOKEN_EXPIRES_IN;

  static async generateAccessToken(userId: string) {
    const now = getISTDate();
    const expiresAt = new Date(now.getTime() + this.parseDurationToMs(this.ACCESS_TOKEN_EXPIRY));

    const accessToken = await new SignJWT({ userId })
      .setProtectedHeader({ alg: 'HS256' })
      .setIssuedAt(now.getTime())
      .setExpirationTime(expiresAt.getTime())
      .sign(this.ACCESS_TOKEN_SECRET);

    // Store access token in User table
    await prisma.user.update({
      where: { id: userId },
      data: { accessToken },
    });

    return {
      accessToken,
      expiresAt,
    };
  }


  static async verifyAccessToken(token: string) {
    try {
      const { payload } = await jwtVerify(token, this.ACCESS_TOKEN_SECRET);
      const userId = payload.userId as string;

      // Verify token matches the one stored in database
      const user = await prisma.user.findUnique({
        where: { id: userId },
        select: { accessToken: true, isActive: true, isDeleted: true },
      });

      if (!user || user.isDeleted || !user.isActive) {
        throw new Error('User not found or inactive');
      }

      if (user.accessToken !== token) {
        throw new Error('Token mismatch');
      }

      return { userId };
    } catch (error) {
      throw new Error('Invalid access token');
    }
  }

  static async revokeAccessToken(userId: string) {
    await prisma.user.update({
      where: { id: userId },
      data: { accessToken: null },
    });
  }

  static async generateTokens(userId: string) {
    // Generate only access token
    const { accessToken, expiresAt } = await this.generateAccessToken(userId);
    
    return {
      accessToken,
      expiresAt,
    };
  }


  private static parseDurationToMs(duration: string): number {
    const match = duration.match(/^(\d+)([smhd])$/);
    if (!match) return 15 * 60 * 1000; // default 15m

    const value = parseInt(match[1]!);
    const unit = match[2]!;

    switch (unit) {
      case 's': return value * 1000;
      case 'm': return value * 60 * 1000;
      case 'h': return value * 60 * 60 * 1000;
      case 'd': return value * 24 * 60 * 60 * 1000;
      default: return 15 * 60 * 1000;
    }
  }
}

export { AuthService };
