import { PrismaClient } from '@prisma/client';

type LogLevel = 'error' | 'warn' | 'info' | 'http' | 'debug' | 'db' | 'auth' | 'cookie' | 'request' | 'response';

type LogContext = {
  userId?: string | null;
  ip?: string | null;
  userAgent?: string | null;
  endpoint?: string | null;
  meta?: Record<string, any>;
  [key: string]: any;
};

export class LoggingService {
  private prisma: PrismaClient;

  constructor(prisma: PrismaClient) {
    this.prisma = prisma;
  }

  async log(level: LogLevel, message: string, context: LogContext = {}) {
    const { userId, ip, userAgent, endpoint, meta = {} } = context;

    try {
      await this.prisma.$executeRaw`
        INSERT INTO logs (
          id,
          level,
          message,
          meta,
          userId,
          ip,
          userAgent,
          endpoint,
          createdAt,
          updatedAt,
          service
        ) VALUES (
          ${Math.random().toString(36).substring(2, 15) + Math.random().toString(36).substring(2, 15)},
          ${level},
          ${message},
          ${JSON.stringify(meta)},
          ${userId || null},
          ${ip || null},
          ${userAgent || null},
          ${endpoint || null},
          NOW(),
          NOW(),
          'backend'
        )`;
    } catch (error) {
      console.error('Failed to log to database:', error);
    }
  }
}
