// src/modules/roles/roles.service.ts
import { prisma } from "../../shared/utils/prismaClient.js";
import { logger } from "../../shared/utils/logger.js";

export const RolesService = {
  async getAllRoles() {
    logger.info("Getting all roles");
    return prisma.role.findMany({
      include: {
        permissions: true,
      },
    });
  },

  async getRoleById(id: string) {
    logger.info({ roleId: id }, "Getting role by ID");
    const role = await prisma.role.findUnique({
      where: { id },
      include: {
        permissions: true,
      },
    });
    if (!role) throw new Error("Role not found");
    return role;
  },

  async createRole(data: { name: string; description?: string }) {
    logger.info({ data }, "Creating role");
    const role = await prisma.role.create({
      data: {
        name: data.name,
        description: data.description || null,
      },
    });
    logger.info({ roleId: role.id }, "Role created successfully");
    return role;
  },

  async updateRole(id: string, data: { name?: string; description?: string }) {
    logger.info({ roleId: id, data }, "Updating role");
    const role = await prisma.role.update({
      where: { id },
      data,
    });
    logger.info({ roleId: id }, "Role updated successfully");
    return role;
  },

  async deleteRole(id: string) {
    logger.info({ roleId: id }, "Deleting role");
    await prisma.role.delete({
      where: { id },
    });
    logger.info({ roleId: id }, "Role deleted successfully");
  },
};
