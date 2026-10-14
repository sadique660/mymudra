import app from './app.js';
import { ENV } from './config/env.js';
import { logger } from './shared/utils/logger.js';
import { prisma } from './shared/utils/prismaClient.js';
import { UsersService } from './modules/users/users.service.js';
import { UsersRepo } from './modules/users/users.repo.js';

const port = Number(ENV.PORT ?? 8000);

async function bootstrap() {
  try {
    await prisma.$connect();
    logger.info('Database connected successfully');

    // Seed roles
    await UsersService.seedRoles();
    logger.info('Roles seeded successfully');

    // Seed admin user if not exists
    const adminEmail = ENV.ADMIN_EMAIL;
    const existingAdmin = await prisma.user.findUnique({
      where: { email: adminEmail },
      select: { id: true, roleId: true },
    });

    if (!existingAdmin) {
      await UsersService.createUser({
        name: ENV.ADMIN_NAME,
        email: adminEmail,
        phone: ENV.ADMIN_PHONE?.toString(),
        password: ENV.ADMIN_PASSWORD,
        dob: ENV.ADMIN_DOB,
        roleName: 'ADMIN',
      });
      logger.info('Admin user created successfully');
    } else {
      // Ensure admin has role assigned
      if (!existingAdmin.roleId) {
        await UsersRepo.assignRoleByName(existingAdmin.id, 'ADMIN');
        logger.info('Admin role assigned to existing user');
      } else {
        logger.info('Admin user already exists with role');
      }
    }
  } catch (error: any) {
    logger.error({ err: error?.message || error }, 'Bootstrap failed');
    process.exit(1);
  }
}

async function startServer() {
  await bootstrap();

  const server = app.listen(port, '0.0.0.0', () => {
    logger.info(`🚀 Server running on http://0.0.0.0:${port}`);
    logger.info(`📱 Local: http://localhost:${port}`);
    logger.info(`� Network: Use your local IP address with port ${port}`);
    logger.info(`🔐 Mobile Auth: http://<YOUR_IP>:${port}/api/mobile/auth/login/mobile`);
  });

  server.on('error', (err: any) => {
    logger.error('❌ Server error:', err);
  });

  // Graceful shutdown
  const shutdown = async () => {
    logger.info('Shutting down...');
    server.close(async () => {
      try {
        await prisma.$disconnect();
        logger.info('Database disconnected');
        process.exit(0);
      } catch (error) {
        logger.error({ error }, 'Error during shutdown');
        process.exit(1);
      }
    });
  };

  process.on('SIGINT', shutdown);
  process.on('SIGTERM', shutdown);
}

startServer().catch((err) => {
  logger.error({ err: err?.message || err }, 'Fatal error starting server');
  process.exit(1);
});