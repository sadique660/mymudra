import type { Request, Response } from 'express';
import { UserPasswordService } from './user-password.service.js';
import { z } from 'zod';

export class UserPasswordController {
  constructor(private readonly userPasswordService: UserPasswordService) {}

  async updateUserPassword(req: Request, res: Response): Promise<void> {
    const updateSchema = z.object({
      userId: z.string().uuid('Invalid user ID'),
      newPassword: z.string().min(4, 'New password must be at least 4 characters long'),
      confirmPassword: z.string().min(4, 'Confirm password must be at least 4 characters long'),
    });

    const body = updateSchema.parse(req.body);
    const adminId = req.user?.id;

    if (!adminId) {
      res.status(401).json({ message: 'Unauthorized' });
      return;
    }

    if (body.newPassword !== body.confirmPassword) {
      res.status(400).json({ message: 'New password and confirm password do not match' });
      return;
    }

    try {
      await this.userPasswordService.updateUserPassword(body.userId, body.newPassword);
      res.status(200).json({ message: 'User password updated successfully' });
    } catch (error: any) {
      res.status(400).json({ message: error.message || 'Failed to update user password' });
    }
  }

  async getUsers(req: Request, res: Response): Promise<void> {
    const searchTerm = req.query.search as string || '';
    try {
      const users = await this.userPasswordService.getUsers(searchTerm);
      res.status(200).json(users);
    } catch (error: any) {
      res.status(400).json({ message: error.message || 'Failed to fetch users' });
    }
  }
}
