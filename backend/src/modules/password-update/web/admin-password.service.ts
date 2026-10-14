import { PrismaClient } from '@prisma/client';
import * as argon2 from 'argon2';

export class AdminPasswordService {
  constructor(private readonly prisma: PrismaClient) {}

  async updateAdminPassword(userId: string, oldPassword: string, newPassword: string): Promise<void> {
    const user = await this.prisma.user.findUnique({ where: { id: userId } });

    if (!user) {
      throw new Error('User not found');
    }

    const isOldPasswordValid = await argon2.verify(user.passwordHash, oldPassword);

    if (!isOldPasswordValid) {
      throw new Error('Old password is incorrect');
    }

    const newPasswordHash = await argon2.hash(newPassword);

    await this.prisma.user.update({
      where: { id: userId },
      data: { passwordHash: newPasswordHash },
    });
  }
}
