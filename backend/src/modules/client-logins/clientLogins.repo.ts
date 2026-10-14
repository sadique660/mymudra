// src/modules/client-logins/clientLogins.repo.ts
import { prisma } from "../../shared/utils/prismaClient.js";
import type { Prisma } from "@prisma/client";

/**
 * Repository for ClientLogin - handles database operations for client onboarding records
 * Following Single Responsibility Principle: only handles data access
 */
export const ClientLoginsRepo = {
  /**
   * Create a new client login (onboarding record)
   */
  async create(data: any) {
    return prisma.clientLogin.create({
      data,
      include: {
        lead: {
          select: {
            id: true,
            firstName: true,
            lastName: true,
            phone: true,
            email: true,
            status: true,
            address: true,
            city: true,
            state: true,
          },
        },
      },
    });
  },

  /**
   * Update an existing client login
   */
  async update(id: string, data: any) {
    return prisma.clientLogin.update({
      where: { id },
      data,
      include: {
        lead: {
          select: {
            id: true,
            firstName: true,
            lastName: true,
            phone: true,
            email: true,
            status: true,
            address: true,
            city: true,
            state: true,
          },
        },
      },
    });
  },

  /**
   * Find client login by ID
   */
  async findById(id: string) {
    return prisma.clientLogin.findUnique({
      where: { id },
      include: {
        lead: {
          select: {
            id: true,
            firstName: true,
            lastName: true,
            phone: true,
            email: true,
            status: true,
            address: true,
            city: true,
            state: true,
          },
        },
      },
    });
  },

  /**
   * Find all client logins with optional filtering
   */
  async findAll(where: any = {}) {
    return prisma.clientLogin.findMany({
      where,
      orderBy: { createdAt: "desc" },
      include: {
        lead: {
          select: {
            id: true,
            firstName: true,
            lastName: true,
            phone: true,
            email: true,
            status: true,
            address: true,
            city: true,
            state: true,
          },
        },
      },
    });
  },

  /**
   * Find client logins by lead ID
   */
  async findByLeadId(leadId: string) {
    return prisma.clientLogin.findMany({
      where: { leadId },
      orderBy: { createdAt: "desc" },
    });
  },

  /**
   * Delete a client login
   */
  async delete(id: string) {
    return prisma.clientLogin.delete({
      where: { id },
    });
  },

  /**
   * Get converted leads (leads with status CONVERTED)
   */
  async getConvertedLeads() {
    return prisma.lead.findMany({
      where: { 
        status: "CONVERTED",
        isDeleted: false,
      },
      select: {
        id: true,
        firstName: true,
        lastName: true,
        phone: true,
        email: true,
        status: true,
        address: true,
        city: true,
        state: true,
        sourceName: true,
        sourceType: true,
        createdAt: true,
        updatedAt: true,
        convertedById: true,
        convertedBy: {
          select: {
            id: true,
            name: true,
            email: true
          }
        },
        clientLogins: {
          select: {
            id: true,
          },
        },
      },
      orderBy: { convertedAt: "desc" },
    });
  },
};
