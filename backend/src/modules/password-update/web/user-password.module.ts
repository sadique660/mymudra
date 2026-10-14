import { PrismaClient } from '@prisma/client';
import { UserPasswordController } from './user-password.controller.js';
import { UserPasswordService } from './user-password.service.js';

export class UserPasswordModule {
  private readonly controller: UserPasswordController;

  constructor(prisma: PrismaClient) {
    const service = new UserPasswordService(prisma);
    this.controller = new UserPasswordController(service);
  }

  getController(): UserPasswordController {
    return this.controller;
  }
}
