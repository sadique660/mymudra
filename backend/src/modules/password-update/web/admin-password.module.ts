import { PrismaClient } from '@prisma/client';
import { AdminPasswordController } from './admin-password.controller.js';
import { AdminPasswordService } from './admin-password.service.js';

export class AdminPasswordModule {
  private readonly controller: AdminPasswordController;

  constructor(prisma: PrismaClient) {
    const service = new AdminPasswordService(prisma);
    this.controller = new AdminPasswordController(service);
  }

  getController(): AdminPasswordController {
    return this.controller;
  }
}
