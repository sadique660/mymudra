// src/modules/loan-types/loanTypes.repo.ts
import { prisma } from "../../shared/utils/prismaClient.js";
import type { CreateLoanTypeInput, UpdateLoanTypeInput } from "./dto/loanType.dto.js";

export const LoanTypesRepo = {
  async create(input: CreateLoanTypeInput) {
    return prisma.loanType.create({
      data: {
        name: input.name,
        description: input.description || null,
      },
    });
  },

  async findAll() {
    return prisma.loanType.findMany({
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
    return prisma.loanType.findUnique({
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
    return prisma.loanType.findUnique({
      where: { name },
    });
  },

  async update(id: string, updates: UpdateLoanTypeInput) {
    const updateData: any = {};
    if (updates.name !== undefined) updateData.name = updates.name;
    if (updates.description !== undefined) updateData.description = updates.description;
    if (updates.isActive !== undefined) updateData.isActive = updates.isActive;

    return prisma.loanType.update({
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
    return prisma.loanType.delete({
      where: { id },
    });
  },
};
