// src/modules/users/users.repo.ts
import { prisma } from "../../shared/utils/prismaClient.js";

const PUBLIC_USER_SELECT = {
    id: true,
    email: true,
    name: true,
    phone: true,
    dob: true,
    roleId: true,
    workLocationId: true,
    isActive: true,
    createdAt: true,
    updatedAt: true,
    profileImagePath: true,
};

export { PUBLIC_USER_SELECT };

export const UsersRepo = {
    async list(params: { search?: string; roleName?: string | null; skip?: number; take?: number }) {
        const where: any = { isDeleted: false };
        if (params.search) {
            const q = params.search;
            where.OR = [
                { name: { contains: q } },
                { email: { contains: q } },
                { phone: { contains: q } },
            ];
        }
        if (params.roleName) {
            where.role = { name: params.roleName as any };
        }

        const [items, total] = await Promise.all([
            prisma.user.findMany({
                where,
                select: {
                    ...PUBLIC_USER_SELECT,
                    role: { select: { name: true } },
                    workLocation: { select: { id: true, name: true } },
                },
                orderBy: { createdAt: 'desc' },
                skip: params.skip ?? 0,
                take: params.take ?? 50,
            }),
            prisma.user.count({ where }),
        ]);

        const mapped = items.map((u: any, index: number) => ({
            id: u.id,
            email: u.email,
            name: u.name,
            phone: u.phone,
            dob: u.dob,
            roleId: u.roleId,
            workLocationId: u.workLocationId,
            workLocation: u.workLocation,
            isActive: u.isActive,
            createdAt: u.createdAt,
            updatedAt: u.updatedAt,
            profileImagePath: u.profileImagePath,
            slNo: (params.skip ?? 0) + index + 1,
            role: u.role?.name || 'TELECALLER',
            roles: u.role ? [u.role.name] : ['TELECALLER'],
            mobile: u.phone, // Alias for frontend compatibility
            dateOfBirth: u.dob,
            status: u.isActive ? 'active' : 'inactive',
        }));

        return { items: mapped, total };
    },

    async findPublicByEmail(email: string) {
        return prisma.user.findUnique({
            where: { email },
            select: PUBLIC_USER_SELECT,
        });
    },

    async findByEmailWithHash(email: string) {
        return prisma.user.findUnique({
            where: { email },
            // include passwordHash for auth only
            select: {
                ...PUBLIC_USER_SELECT,
                passwordHash: true,
            },
        });
    },

    async findPublicById(id: string) {
        return prisma.user.findUnique({
            where: { id },
            select: PUBLIC_USER_SELECT,
        });
    },

    async findPublicByIdWithRole(id: string) {
        const user = await prisma.user.findUnique({
            where: { id },
            select: {
                ...PUBLIC_USER_SELECT,
                role: {
                    select: {
                        name: true,
                    }
                },
                workLocation: { select: { id: true, name: true } },
            },
        });

        if (!user) return null;

        // Transform to include role as string and roles array
        return {
            id: user.id,
            email: user.email,
            name: user.name,
            phone: user.phone,
            dob: user.dob,
            roleId: user.roleId,
            workLocationId: user.workLocationId,
            workLocation: user.workLocation,
            isActive: user.isActive,
            createdAt: user.createdAt,
            updatedAt: user.updatedAt,
            profileImagePath: user.profileImagePath,
            role: user.role?.name || 'TELECALLER', // Fallback if role not loaded
            roles: user.role ? [user.role.name] : ['TELECALLER'],
        };
    },

    async findById(id: string) {
        // full object (internal). Avoid using this in controllers.
        return prisma.user.findUnique({ where: { id } });
    },

    async create(data: {
        name?: string;
        email: string;
        phone?: string | null;
        dob?: Date | null;
        passwordHash: string;
        roleId: string;
        workLocationId: string | null;
    }) {
        const { passwordHash, ...rest } = data as any;
        return prisma.user.create({
            data: { ...rest, passwordHash },
            select: PUBLIC_USER_SELECT, // return public shape by default
        });
    },

    async updateBasic(id: string, data: { name?: string; email?: string; phone?: string | null; dob?: Date | null; workLocationId?: string | null }) {
        // Check if user exists first
        const exists = await prisma.user.findUnique({
            where: { id },
            select: { id: true }
        });

        if (!exists) {
            throw new Error('User not found');
        }

        // Build update data object with only defined fields
        const updateData: any = {};
        if (data.name !== undefined) updateData.name = data.name;
        if (data.email !== undefined) updateData.email = data.email;
        if (data.phone !== undefined) updateData.phone = data.phone;
        if (data.dob !== undefined) updateData.dob = data.dob;
        if (data.workLocationId !== undefined) updateData.workLocationId = data.workLocationId;

        return prisma.user.update({
            where: { id },
            data: updateData,
            select: PUBLIC_USER_SELECT,
        });
    },

    async assignRoleByName(userId: string, roleName: string) {
        const role = await prisma.role.findUnique({ where: { name: roleName as any } });
        if (!role) throw new Error('Role not found');
        return prisma.user.update({ where: { id: userId }, data: { roleId: role.id }, select: PUBLIC_USER_SELECT });
    },

    async createRoleIfMissing(roleName: string, description = "") {
        return prisma.role.upsert({
            where: { name: roleName as any },
            update: {},
            create: { name: roleName as any, description },
        });
    },

    async findAllPublic() {
        const result = await this.list({});
        return result.items;
    },
};
