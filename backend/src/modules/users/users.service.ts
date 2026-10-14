// src/modules/users/users.service.ts (only relevant parts changed)
import argon2 from "argon2";
import { UsersRepo, PUBLIC_USER_SELECT } from "./users.repo.js";
import type { CreateUserInput } from "./dto/createUser.dto.js";
import { prisma } from "../../shared/utils/prismaClient.js";
import { logger } from "../../shared/utils/logger.js";


export const UsersService = {
    async createUser(input: CreateUserInput) {
        logger.info({ input: { ...input, password: undefined } }, "Creating new user");

        const existing = await UsersRepo.findPublicByEmail(input.email);
        if (existing) throw new Error("Email already in use");

        const role = await prisma.role.findUnique({ where: { name: input.roleName } });
        if (!role) {
            throw new Error(`Role ${input.roleName} not found. Seed roles first.`);
        }

        // Generate password if not provided
        let password = input.password;
        if (!password && input.dob) {
          // Extract year from DOB (format: YYYY-MM-DD)
          const year = input.dob.split('-')[0];
          password = year;
        }
        
        if (!password) {
          throw new Error("Password is required or provide DOB for auto-generation");
        }

        const passwordHash = await argon2.hash(password);

        // create user and get public data
        const created = await UsersRepo.create({
            name: input.name,
            email: input.email,
            phone: input.phone ?? null,
            dob: input.dob ? new Date(input.dob) : null,
            passwordHash,
            roleId: role.id,
            workLocationId: input.workLocationId ?? null,
        });

        // In dev you may want to show temp password, but in prod DO NOT return it.
        // Do not return password; caller should communicate policy out-of-band
        return { user: created };
    },

    async getUserById(id: string) {
        return UsersRepo.findPublicById(id);
    },

    async getUserByIdWithRole(id: string) {
        return UsersRepo.findPublicByIdWithRole(id);
    },

    async getAllUsers() {
        return UsersRepo.findAllPublic();
    },

    async updateUser(id: string, updates: any) {
        logger.info({ userId: id, updates }, "Updating user");

        const data: any = {};
        if (updates.name !== undefined) data.name = updates.name;
        if (updates.email !== undefined) data.email = updates.email;
        if (updates.phone !== undefined) data.phone = updates.phone;
        if (updates.dob !== undefined) data.dob = updates.dob ? new Date(updates.dob) : null;
        if (updates.workLocationId !== undefined) data.workLocationId = updates.workLocationId;
        if (updates.profileImagePath !== undefined) data.profileImagePath = updates.profileImagePath;

        const updated = await UsersRepo.updateBasic(id, data);
        
        // Fetch with role information for response
        const userWithRole = await UsersRepo.findPublicByIdWithRole(id);

        logger.info({ userId: id }, "User updated successfully");
        return userWithRole;
    },

    async updateProfileImage(userId: string, imagePath: string) {
        logger.info({ userId }, "Updating user profile image");

        await prisma.user.update({
            where: { id: userId },
            data: { profileImagePath: imagePath },
        });

        const userWithRole = await UsersRepo.findPublicByIdWithRole(userId);
        if (!userWithRole) {
            throw new Error("User not found after updating profile image");
        }

        logger.info({ userId }, "User profile image updated successfully");
        return userWithRole;
    },

    async deleteUser(id: string) {
        logger.info({ userId: id }, "Deleting user");

        await prisma.user.update({
            where: { id },
            data: { isDeleted: true },
        });

        logger.info({ userId: id }, "User deleted successfully");
    },

    async changeUserStatus(id: string, isActive: boolean) {
        logger.info({ userId: id, isActive }, "Changing user status");

        await prisma.user.update({
            where: { id },
            data: { isActive },
        });

        // Fetch with role information for response
        const userWithRole = await UsersRepo.findPublicByIdWithRole(id);

        logger.info({ userId: id, isActive }, "User status changed successfully");
        return userWithRole;
    },

    async changePassword(userId: string, newPassword: string) {
        logger.info({ userId }, "Changing user password");

        const passwordHash = await argon2.hash(newPassword);

        const updated = await prisma.user.update({
            where: { id: userId },
            data: { passwordHash },
            select: PUBLIC_USER_SELECT,
        });

        logger.info({ userId }, "Password changed successfully");
        return updated;
    },

    async getUsersByRole(roleName: string) {
        logger.info({ roleName }, "Getting users by role");

        const users = await prisma.user.findMany({
            where: {
                role: {
                    name: roleName
                },
                isActive: true,
                isDeleted: false
            },
            select: {
                id: true,
                name: true,
                email: true,
                phone: true
            },
            orderBy: { name: 'asc' }
        });

        logger.info({ roleName, count: users.length }, "Users retrieved successfully");
        return users;
    },

    async seedRoles() {
        logger.info('Seeding roles...');

        const roles = ["ADMIN", "SUPERVISOR", "SENIOR", "TELECALLER", "FIELD_AGENT"];
        for (const roleName of roles) {
            await UsersRepo.createRoleIfMissing(roleName, `${roleName} role`);
        }

        logger.info('Roles seeded successfully');
    },

    async assignRole(userId: string, roleName: string) {
        logger.info({ userId, roleName }, "Assigning role to user");

        const role = await prisma.role.findUnique({ where: { name: roleName as any } });
        if (!role) throw new Error(`Role ${roleName} not found`);

        await prisma.user.update({
            where: { id: userId },
            data: { roleId: role.id },
        });

        // Fetch with role information for response
        const userWithRole = await UsersRepo.findPublicByIdWithRole(userId);

        logger.info({ userId, roleName }, "Role assigned successfully");
        return userWithRole;
    },

    async getAllRoles() {
        logger.info('Getting all roles');

        const roles = await prisma.role.findMany({
            select: {
                id: true,
                name: true,
                description: true,
            },
            orderBy: { name: 'asc' }
        });

        logger.info({ count: roles.length }, "Roles retrieved successfully");
        return roles;
    },
};
