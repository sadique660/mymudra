import type { Request, Response } from 'express';
import { AdminPasswordService } from './admin-password.service.js';
import { z } from 'zod';

export class AdminPasswordController {
  constructor(private readonly adminPasswordService: AdminPasswordService) {}

  async updateAdminPassword(req: Request, res: Response): Promise<void> {
    const updateSchema = z.object({
      oldPassword: z.string().min(1, 'Old password is required'),
      newPassword: z.string().min(8, 'New password must be at least 8 characters long'),
      confirmPassword: z.string().min(8, 'Confirm password must be at least 8 characters long'),
    });

    const body = updateSchema.parse(req.body);
    const userId = req.user?.id;

    if (!userId) {
      res.status(401).json({ message: 'Unauthorized' });
      return;
    }

    if (body.newPassword !== body.confirmPassword) {
      res.status(400).json({ message: 'New password and confirm password do not match' });
      return;
    }

    try {
      await this.adminPasswordService.updateAdminPassword(userId, body.oldPassword, body.newPassword);
      res.status(200).json({ message: 'Password updated successfully' });
    } catch (error: any) {
      res.status(400).json({ message: error.message || 'Failed to update password' });
    }
  }
}
