import { PrismaClient } from '@prisma/client';
import * as argon2 from 'argon2';

export class UserPasswordService {
  constructor(private readonly prisma: PrismaClient) {}

  async updateUserPassword(userId: string, newPassword: string): Promise<void> {
    const user = await this.prisma.user.findUnique({ where: { id: userId } });

    if (!user) {
      throw new Error('User not found');
    }

    const newPasswordHash = await argon2.hash(newPassword);

    await this.prisma.user.update({
      where: { id: userId },
      data: { passwordHash: newPasswordHash },
    });
  }

  async getUsers(searchTerm: string): Promise<any> {
    return this.prisma.user.findMany({
      where: {
        OR: [
          { name: { contains: searchTerm } },
          { email: { contains: searchTerm } },
          { phone: { contains: searchTerm } },
        ],
      },
      select: {
        id: true,
        name: true,
        email: true,
        phone: true,
        role: {
          select: { name: true },
        },
        isActive: true,
        createdAt: true,
      },
    });
  }
}
