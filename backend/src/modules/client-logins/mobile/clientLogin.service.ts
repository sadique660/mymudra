// src/modules/client-logins/mobile/clientLogin.service.ts
import { ClientLoginsRepo } from "../clientLogins.repo.js";
import type { CreateClientLoginInput, UpdateClientLoginInput } from "./clientLogin.dto.js";
import { logger } from "../../../shared/utils/logger.js";
import { prisma } from "../../../shared/utils/prismaClient.js";

/**
 * Service for mobile client login operations
 * Following Single Responsibility: handles business logic for mobile client onboarding
 * Separated from web to prevent coupling and allow independent evolution
 */
export const MobileClientLoginService = {
  /**
   * Create a new client login (onboard a converted lead)
   */
  async createClientLogin(input: CreateClientLoginInput, userId?: string) {
    logger.info({ leadId: input.leadId }, "Creating client login for mobile");

    // Fetch the lead to get convertedBy information
    const lead = await prisma.lead.findUnique({
      where: { id: input.leadId },
      select: { convertedById: true, convertedBy: { select: { name: true } } },
    });

    // Convert date strings to Date objects for Prisma
    const data = {
      lead: {
        connect: { id: input.leadId },
      },
      clientName: input.clientName,
      bankLocation: input.bankLocation ?? null,
      loseNo: input.loseNo ?? null,
      loginDate: input.loginDate ? new Date(input.loginDate) : null,
      loginAmount: input.loginAmount ?? null,
      disbAmount: input.disbAmount ?? null,
      roi: input.roi ?? null,
      tenure: input.tenure ?? null,
      disbursedDate: input.disbursedDate ? new Date(input.disbursedDate) : null,
      smName: input.smName ?? null,
      insuranceAmount: input.insuranceAmount ?? null,
      insuranceName: input.insuranceName ?? null,
      customerDocuments: input.customerDocuments ?? null,
      emiStartDate: input.emiStartDate ? new Date(input.emiStartDate) : null,
      emiEndDate: input.emiEndDate ? new Date(input.emiEndDate) : null,
      rejectRemark: input.rejectRemark ?? null,
      createdBy: userId ?? null,
      createdById: userId ?? null,
      convertedById: lead?.convertedById ?? null,
      convertedByName: lead?.convertedBy?.name ?? null,
    };

    // Cast to any until Prisma client is regenerated with updated schema
    const clientLogin = await ClientLoginsRepo.create(data as any);
    
    logger.info({ clientLoginId: clientLogin.id }, "Client login created successfully for mobile");
    return clientLogin;
  },

  /**
   * Update an existing client login
   */
  async updateClientLogin(id: string, input: UpdateClientLoginInput) {
    logger.info({ clientLoginId: id }, "Updating client login for mobile");

    // Convert date strings to Date objects for Prisma
    const data: Record<string, any> = {};
    
    if (input.clientName !== undefined) data.clientName = input.clientName;
    if (input.bankLocation !== undefined) data.bankLocation = input.bankLocation ?? null;
    if (input.loseNo !== undefined) data.loseNo = input.loseNo ?? null;
    if (input.loginDate !== undefined) data.loginDate = input.loginDate ? new Date(input.loginDate) : null;
    if (input.loginAmount !== undefined) data.loginAmount = input.loginAmount ?? null;
    if (input.disbAmount !== undefined) data.disbAmount = input.disbAmount ?? null;
    if (input.roi !== undefined) data.roi = input.roi ?? null;
    if (input.tenure !== undefined) data.tenure = input.tenure ?? null;
    if (input.disbursedDate !== undefined) data.disbursedDate = input.disbursedDate ? new Date(input.disbursedDate) : null;
    if (input.smName !== undefined) data.smName = input.smName ?? null;
    if (input.insuranceAmount !== undefined) data.insuranceAmount = input.insuranceAmount ?? null;
    if (input.insuranceName !== undefined) data.insuranceName = input.insuranceName ?? null;
    if (input.customerDocuments !== undefined) data.customerDocuments = input.customerDocuments ?? null;
    if (input.emiStartDate !== undefined) data.emiStartDate = input.emiStartDate ? new Date(input.emiStartDate) : null;
    if (input.emiEndDate !== undefined) data.emiEndDate = input.emiEndDate ? new Date(input.emiEndDate) : null;
    if (input.status !== undefined) data.status = input.status;
    if (input.rejectRemark !== undefined) data.rejectRemark = input.rejectRemark ?? null;
    if (input.remarks !== undefined) data.remarks = input.remarks ?? null;

    const clientLogin = await ClientLoginsRepo.update(id, data);
    
    logger.info({ clientLoginId: id }, "Client login updated successfully for mobile");
    return clientLogin;
  },

  /**
   * Get a client login by ID
   */
  async getClientLoginById(id: string) {
    logger.info({ clientLoginId: id }, "Fetching client login for mobile");
    
    const clientLogin = await ClientLoginsRepo.findById(id);
    if (!clientLogin) {
      throw new Error("Client login not found");
    }
    
    return clientLogin;
  },

  /**
   * List all client logins
   */
  async listClientLogins() {
    logger.info("Fetching all client logins for mobile");
    return ClientLoginsRepo.findAll();
  },

  /**
   * Get converted leads (available for client login creation)
   */
  async getConvertedLeads() {
    logger.info("Fetching converted leads for mobile");
    return ClientLoginsRepo.getConvertedLeads();
  },

  /**
   * Delete a client login
   */
  async deleteClientLogin(id: string) {
    logger.info({ clientLoginId: id }, "Deleting client login for mobile");
    return ClientLoginsRepo.delete(id);
  },

  /**
   * Get stats for converted leads and client logins for the current user
   */
  async getConvertedLeadsStats(userId: string) {
    logger.info({ userId }, "Fetching converted leads and client login stats for mobile");
    
    // Get converted leads stats based on LeadEvent entries with newStatus CONVERTED
    const convertedLeads = await prisma.leadEvent.count({
      where: {
        newStatus: "CONVERTED",
        createdById: userId,
      },
    });
    
    const convertedLeadsYear = await prisma.leadEvent.count({
      where: {
        newStatus: "CONVERTED",
        createdById: userId,
        createdAt: {
          gte: new Date(new Date().getFullYear(), 0, 1),
        },
      },
    });
    
    const convertedLeadsMonth = await prisma.leadEvent.count({
      where: {
        newStatus: "CONVERTED",
        createdById: userId,
        createdAt: {
          gte: new Date(new Date().getFullYear(), new Date().getMonth(), 1),
        },
      },
    });
    
    const convertedLeadsWeek = await prisma.leadEvent.count({
      where: {
        newStatus: "CONVERTED",
        createdById: userId,
        createdAt: {
          gte: new Date(new Date().setDate(new Date().getDate() - 7)),
        },
      },
    });
    
    const convertedLeadsFifteenDays = await prisma.leadEvent.count({
      where: {
        newStatus: "CONVERTED",
        createdById: userId,
        createdAt: {
          gte: new Date(new Date().setDate(new Date().getDate() - 15)),
        },
      },
    });
    
    const convertedLeadsThreeMonths = await prisma.leadEvent.count({
      where: {
        newStatus: "CONVERTED",
        createdById: userId,
        createdAt: {
          gte: new Date(new Date().setMonth(new Date().getMonth() - 3)),
        },
      },
    });
    
    const convertedLeadsSixMonths = await prisma.leadEvent.count({
      where: {
        newStatus: "CONVERTED",
        createdById: userId,
        createdAt: {
          gte: new Date(new Date().setMonth(new Date().getMonth() - 6)),
        },
      },
    });
    
    // Get client logins stats
    const clientLogins = await prisma.clientLogin.count({
      where: {
        convertedById: userId,
        status: "APPROVED",
      },
    });
    
    const clientLoginsYear = await prisma.clientLogin.count({
      where: {
        convertedById: userId,
        status: "APPROVED",
        createdAt: {
          gte: new Date(new Date().getFullYear(), 0, 1),
        },
      },
    });
    
    const clientLoginsMonth = await prisma.clientLogin.count({
      where: {
        convertedById: userId,
        status: "APPROVED",
        createdAt: {
          gte: new Date(new Date().getFullYear(), new Date().getMonth(), 1),
        },
      },
    });
    
    const clientLoginsWeek = await prisma.clientLogin.count({
      where: {
        convertedById: userId,
        status: "APPROVED",
        createdAt: {
          gte: new Date(new Date().setDate(new Date().getDate() - 7)),
        },
      },
    });
    
    const clientLoginsFifteenDays = await prisma.clientLogin.count({
      where: {
        convertedById: userId,
        status: "APPROVED",
        createdAt: {
          gte: new Date(new Date().setDate(new Date().getDate() - 15)),
        },
      },
    });
    
    const clientLoginsThreeMonths = await prisma.clientLogin.count({
      where: {
        convertedById: userId,
        status: "APPROVED",
        createdAt: {
          gte: new Date(new Date().setMonth(new Date().getMonth() - 3)),
        },
      },
    });
    
    const clientLoginsSixMonths = await prisma.clientLogin.count({
      where: {
        convertedById: userId,
        status: "APPROVED",
        createdAt: {
          gte: new Date(new Date().setMonth(new Date().getMonth() - 6)),
        },
      },
    });
    
    return {
      convertedClients: {
        lifetime: convertedLeads,
        year: convertedLeadsYear,
        month: convertedLeadsMonth,
        week: convertedLeadsWeek,
        fifteenDays: convertedLeadsFifteenDays,
        threeMonths: convertedLeadsThreeMonths,
        sixMonths: convertedLeadsSixMonths,
      },
      clientLogins: {
        lifetime: clientLogins,
        year: clientLoginsYear,
        month: clientLoginsMonth,
        week: clientLoginsWeek,
        fifteenDays: clientLoginsFifteenDays,
        threeMonths: clientLoginsThreeMonths,
        sixMonths: clientLoginsSixMonths,
      },
    };
  },
};
