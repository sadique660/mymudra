// src/modules/partner-banks/partnerBanks.repo.ts
import { prisma } from "../../shared/utils/prismaClient.js";
import type { CreatePartnerBankInput, UpdatePartnerBankInput } from "./dto/partnerBank.dto.js";

export const PartnerBanksRepo = {
  async create(input: CreatePartnerBankInput) {
    return prisma.partnerBank.create({
      data: {
        name: input.name,
        description: input.description || null,
      },
    });
  },

  async findAll() {
    return prisma.partnerBank.findMany({
      include: { 
        clientLogins: true,
        _count: {
          select: { clientLogins: true }
        }
      },
      orderBy: { name: "asc" },
    });
  },

  async findById(id: string) {
    return prisma.partnerBank.findUnique({
      where: { id },
      include: { 
        clientLogins: true,
        _count: {
          select: { clientLogins: true }
        }
      },
    });
  },

  async findByName(name: string) {
    return prisma.partnerBank.findUnique({
      where: { name },
    });
  },

  async update(id: string, updates: UpdatePartnerBankInput) {
    const updateData: any = {};
    if (updates.name !== undefined) updateData.name = updates.name;
    if (updates.description !== undefined) updateData.description = updates.description;
    if (updates.isActive !== undefined) updateData.isActive = updates.isActive;

    return prisma.partnerBank.update({
      where: { id },
      data: updateData,
      include: { 
        clientLogins: true,
        _count: {
          select: { clientLogins: true }
        }
      },
    });
  },

  async delete(id: string) {
    return prisma.partnerBank.delete({
      where: { id },
    });
  },
};
