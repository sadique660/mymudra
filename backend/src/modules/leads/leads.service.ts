// src/modules/leads/leads.service.ts
import { LeadsRepo } from "./leads.repo.js";
import type { CreateLeadInput } from "./dto/createLead.dto.js";
import { logger } from "../../shared/utils/logger.js";
import { prisma } from "../../shared/utils/prismaClient.js";
import { getISTDate } from "../../shared/utils/timezone.js";

export const LeadsService = {
  async createLead(input: CreateLeadInput) {
    logger.info({ input }, "Creating new lead");

    // Business logic: score defaults to 0 if not provided
    // Filter undefined values for exactOptionalPropertyTypes
    const leadData: any = {
      firstName: input.firstName,
      lastName: input.lastName,
      phone: input.phone,
      address: input.address,
      city: input.city,
      state: input.state,
      pincode: input.pincode,
      score: input.score ?? 0,
    };

    // Add optional fields only if defined
    if (input.email !== undefined) leadData.email = input.email;
    if (input.secondaryPhone !== undefined) leadData.secondaryPhone = input.secondaryPhone;
    if (input.currentOwnerId !== undefined) leadData.currentOwnerId = input.currentOwnerId;
    if (input.createdById !== undefined) leadData.createdById = input.createdById;
    if (input.sourceId !== undefined) leadData.sourceId = input.sourceId;
    if (input.sourceType !== undefined) leadData.sourceType = input.sourceType;
    if (input.sourceName !== undefined) leadData.sourceName = input.sourceName;
    if (input.note !== undefined) leadData.note = input.note;

    const created = await LeadsRepo.create(leadData);
    logger.info({ leadId: created.id }, "Lead created successfully");
    return created;
  },

  async getLeads(filters?: { 
    scoreMin?: number; 
    scoreMax?: number; 
    city?: string;
    assigned?: boolean;
    search?: string;
    dateFrom?: string;
    dateTo?: string;
    status?: string;
    sourceType?: string;
    events?: {
      some: {
        eventType: string;
        scheduledAt?: { lte?: Date };
      }
    }
  }, pagination?: { page?: number; limit?: number }) {
    const page = Math.max(1, Number(pagination?.page ?? 1));
    const rawLimit = Number(pagination?.limit ?? 100);
    const limit = Math.min(500, Math.max(1, rawLimit));
    const skip = (page - 1) * limit;

    return LeadsRepo.findAll(filters, { skip, take: limit });
  },

  async getLeadById(id: string) {
    const lead = await LeadsRepo.findById(id);
    if (!lead) throw new Error("Lead not found");
    return lead;
  },

  async updateLead(id: string, updates: Partial<CreateLeadInput>) {
    logger.info({ leadId: id, updates }, "Updating lead");

    const existing = await this.getLeadById(id);
    // Business logic: validate updates if needed

    const updated = await LeadsRepo.update(id, updates);
    logger.info({ leadId: id }, "Lead updated successfully");
    return updated;
  },

  async deleteLead(id: string) {
    logger.info({ leadId: id }, "Deleting lead");

    const existing = await this.getLeadById(id);
    await LeadsRepo.delete(id);
    logger.info({ leadId: id }, "Lead deleted successfully");
  },

  async assignLead(id: string, userId: string, reason?: string) {
    logger.info({ leadId: id, userId, reason }, "Assigning lead");

    const lead = await this.getLeadById(id);
    const updated = await prisma.lead.update({
      where: { id },
      data: { currentOwnerId: userId },
    });

    // Create assignment history
    await prisma.leadAssignment.create({
      data: {
        leadId: id,
        assignedToId: userId,
        reason: reason || 'Assigned by admin',
      },
    });

    logger.info({ leadId: id, userId }, "Lead assigned successfully");
    return updated;
  },

  async convertLead(id: string, plan?: string, remarks?: string) {
    logger.info({ leadId: id, plan, remarks }, "Converting lead");

    const lead = await this.getLeadById(id);
    const updated = await prisma.lead.update({
      where: { id },
      data: {
        status: 'CONVERTED',
        convertedAt: getISTDate(),
        convertedById: lead.currentOwnerId,
      },
    });

    // Create conversion event
    await prisma.leadEvent.create({
      data: {
        leadId: id,
        eventType: 'CONVERSION',
        note: `Plan: ${plan}${remarks ? `, Remarks: ${remarks}` : ''}`,
      },
    });

    logger.info({ leadId: id }, "Lead converted successfully");
    return updated;
  },

  async updateLeadStatus(id: string, status: string, reason?: string) {
    logger.info({ leadId: id, status, reason }, "Updating lead status");

    const lead = await this.getLeadById(id);
    const updated = await prisma.lead.update({
      where: { id },
      data: {
        status: status as any,
        statusUpdatedAt: getISTDate(),
      },
    });

    // Create status change event
    await prisma.leadEvent.create({
      data: {
        leadId: id,
        eventType: 'STATUS_CHANGE',
        oldStatus: lead.status,
        newStatus: status as any,
        note: reason || null,
      },
    });

    logger.info({ leadId: id, status }, "Lead status updated successfully");
    return updated;
  },

  async addLeadNote(id: string, note: string, type?: string) {
    logger.info({ leadId: id, type }, "Adding lead note");

    await this.getLeadById(id); // verify exists

    const created = await prisma.leadNote.create({
      data: {
        leadId: id,
        content: note,
        type: (type as any) || 'CALL',
      },
    });

    logger.info({ leadId: id, noteId: created.id }, "Lead note added successfully");
    return created;
  },

  async getLeadHistory(id: string) {
    logger.info({ leadId: id }, "Getting lead history");

    await this.getLeadById(id); // verify exists

    const [assignments, events, notes] = await Promise.all([
      prisma.leadAssignment.findMany({
        where: { leadId: id },
        include: { assignedTo: { select: { name: true } } },
        orderBy: { assignedAt: 'desc' },
      }),
      prisma.leadEvent.findMany({
        where: { leadId: id },
        orderBy: { createdAt: 'desc' },
      }),
      prisma.leadNote.findMany({
        where: { leadId: id },
        orderBy: { createdAt: 'desc' },
      }),
    ]);

    const history = [
      ...assignments.map((a: any) => ({ type: 'ASSIGNMENT', ...a })),
      ...events.map((e: any) => ({ type: 'EVENT', ...e })),
      ...notes.map((n: any) => ({ type: 'NOTE', ...n })),
    ].sort((a: any, b: any) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());

    return history;
  },

  async getInterestedClients() {
    return LeadsRepo.findAll({
      status: 'INTERESTED_CLIENT',
      sourceType: 'WEBSITE'
    });
  },

  async getAssignedInterestedClients() {
    return LeadsRepo.findAll({
      status: 'INTERESTED_CLIENT',
      sourceType: 'WEBSITE',
      assigned: true
    });
  },

  async bulkAssignInterestedClients(leadIds: string[], userId: string, assignmentType: string) {
    logger.info({ leadIds: leadIds.length, userId, assignmentType }, "Starting bulk assignment of interested clients");
    
    const results = {
      success: true,
      total: leadIds.length,
      successful: 0,
      failed: 0,
      errors: [] as Array<{ leadId: string; error: string }>,
    };

    for (const leadId of leadIds) {
      try {
        await this.assignLead(leadId, userId, `Bulk assigned as ${assignmentType}`);
        results.successful++;
      } catch (error: any) {
        results.failed++;
        results.errors.push({
          leadId,
          error: error.message || 'Assignment failed',
        });
      }
    }

    logger.info({ results }, "Bulk assignment of interested clients completed");
    return results;
  },

  async bulkUploadLeads(leads: CreateLeadInput[], userId: string) {
    logger.info({ userId, count: leads.length }, "Starting bulk lead upload");

    const results = {
      success: true,
      total: leads.length,
      successful: 0,
      failed: 0,
      duplicates: 0,
      errors: [] as Array<{ row: number; data: CreateLeadInput; error: string }>,
      duplicateLeads: [] as Array<{ row: number; data: CreateLeadInput; error: string; existingLeadId: string }>,
    };

    for (let i = 0; i < leads.length; i++) {
      const lead = leads[i];
      if (!lead) {
        results.failed++;
        results.errors.push({
          row: i + 1,
          data: {} as CreateLeadInput,
          error: 'Lead data is missing',
        });
        continue;
      }

      try {
        // Check for duplicate lead based on firstName, (optional) lastName, and phone
        const where: any = {
          firstName: lead.firstName,
          phone: lead.phone,
          isDeleted: false,
        };

        if (lead.lastName) {
          where.lastName = lead.lastName;
        }

        const duplicateCheck = await prisma.lead.findFirst({
          where,
          select: {
            id: true,
            firstName: true,
            lastName: true,
            phone: true,
            createdAt: true,
          },
        });

        if (duplicateCheck) {
          results.duplicates++;
          results.duplicateLeads.push({
            row: i + 1,
            data: lead,
            error: `Duplicate lead found - already exists (ID: ${duplicateCheck.id})`,
            existingLeadId: duplicateCheck.id,
          });
          continue;
        }

        // If not duplicate, create the lead
        await this.createLead(lead);
        results.successful++;
      } catch (error: any) {
        results.failed++;
        results.errors.push({
          row: i + 1,
          data: lead,
          error: error.message || 'Upload failed',
        });
      }
    }

    logger.info({ results }, "Bulk lead upload completed");
    return results;
  },

  async bulkAssignLeads(leadIds: string[], userId: string, assignmentType: string) {
    logger.info({ leadIds: leadIds.length, userId, assignmentType }, "Starting bulk lead assignment");

    const results = {
      success: true,
      total: leadIds.length,
      successful: 0,
      failed: 0,
      errors: [] as Array<{ leadId: string; error: string }>,
    };

    for (const leadId of leadIds) {
      try {
        await this.assignLead(leadId, userId, `Bulk assigned as ${assignmentType}`);
        results.successful++;
      } catch (error: any) {
        results.failed++;
        results.errors.push({
          leadId,
          error: error.message || 'Assignment failed',
        });
      }
    }

    logger.info({ results }, "Bulk lead assignment completed");
    return results;
  },

  /**
   * Bulk assign postponed leads to a user (telecaller or senior) and move them out of POSTPONED status.
   * This ensures they appear in the assignee's normal assigned leads view instead of staying in postponed.
   */
  async bulkAssignPostponedLeads(leadIds: string[], userId: string, assignmentType: string) {
    logger.info({ leadIds: leadIds.length, userId, assignmentType }, "Starting bulk postponed lead assignment");

    const results = {
      success: true,
      total: leadIds.length,
      successful: 0,
      failed: 0,
      errors: [] as Array<{ leadId: string; error: string }>,
    };

    // Decide target status based on assignment type
    // For telecallers, move back to CONTACTED instead of FOLLOW_UP
    const targetStatus = assignmentType === 'senior' ? 'ASSIGNED_TO_SENIOR' : 'CONTACTED';

    for (const leadId of leadIds) {
      try {
        // Reassign owner
        await this.assignLead(leadId, userId, `Postponed reassigned as ${assignmentType}`);
        // Move status away from POSTPONED so it shows in normal assigned leads
        await this.updateLeadStatus(leadId, targetStatus);
        results.successful++;
      } catch (error: any) {
        results.failed++;
        results.errors.push({
          leadId,
          error: error.message || 'Postponed assignment failed',
        });
      }
    }

    logger.info({ results }, "Bulk postponed lead assignment completed");
    return results;
  },

  async getUnassignedLeads(filters?: any) {
    const baseFilters = {
      assigned: false,
      status: { not: 'INTERESTED_CLIENT' },
      ...filters
    };
    return LeadsRepo.findAll(baseFilters);
  },

  async getPostponedLeads(filters?: {
    search?: string;
    city?: string;
    showOverdueOnly?: boolean;
  }) {
    const now = new Date();
    const baseFilters: any = {
      status: 'POSTPONED',
      search: filters?.search,
      city: filters?.city,
    };

    // Get all postponed leads with their scheduleAt dates
    const leads = await LeadsRepo.findAll(baseFilters);

    // Filter by overdue if needed (do this after fetching to ensure scheduleAt is available)
    if (filters?.showOverdueOnly) {
      return leads.filter((lead: any) => 
        lead.scheduleAt && new Date(lead.scheduleAt) <= now
      );
    }

    return leads;
  },

  /**
   * Get user conversion statistics
   * Returns: converted leads count and approved client logins count (lifetime and monthly)
   */
  async getUserConversionStats(userId: string) {
    logger.info({ userId }, "Getting user conversion statistics");

    // Calculate key date boundaries in IST
    const now = getISTDate();
    const startOfToday = new Date(now.getFullYear(), now.getMonth(), now.getDate());
    const firstDayOfMonth = new Date(now.getFullYear(), now.getMonth(), 1);
    const firstDayOfYear = new Date(now.getFullYear(), 0, 1);

    // Rolling windows that do NOT double-count "today":
    // last7Days, last15Days, last30Days are defined as the N days BEFORE today.
    const startOfLast7Days = new Date(startOfToday);
    startOfLast7Days.setDate(startOfToday.getDate() - 7);

    const startOfLast15Days = new Date(startOfToday);
    startOfLast15Days.setDate(startOfToday.getDate() - 15);

    const startOfLast30Days = new Date(startOfToday);
    startOfLast30Days.setDate(startOfToday.getDate() - 30);

    // Month-based windows use calendar boundaries.
    // "Last 3 months" and "Last 6 months" are defined as the past 3/6 calendar months
    // (excluding any data before that window), up to and including today.
    const startOfLast3Months = new Date(now.getFullYear(), now.getMonth() - 2, 1);
    const startOfLast6Months = new Date(now.getFullYear(), now.getMonth() - 5, 1);

    // Helper to count converted leads for a given date range [from, to).
    const countConvertedInRange = async (from?: Date, to?: Date) => {
      const where: any = {
        convertedById: userId,
        status: 'CONVERTED',
        isDeleted: false,
      };
      if (from || to) {
        where.convertedAt = {};
        if (from) {
          where.convertedAt.gte = from;
        }
        if (to) {
          where.convertedAt.lt = to;
        }
      }
      return prisma.lead.count({ where });
    };

    // Helper to count approved client logins for a given date range [from, to).
    const countApprovedLoginsInRange = async (from?: Date, to?: Date) => {
      const where: any = {
        convertedById: userId,
        status: 'APPROVED',
      };
      if (from || to) {
        where.createdAt = {};
        if (from) {
          where.createdAt.gte = from;
        }
        if (to) {
          where.createdAt.lt = to;
        }
      }
      return prisma.clientLogin.count({ where });
    };

    const [
      totalConvertedLeads,
      todayConvertedLeads,
      weekConvertedLeads,
      days15ConvertedLeads,
      days30ConvertedLeads,
      monthConvertedLeads,
      threeMonthConvertedLeads,
      sixMonthConvertedLeads,
      yearConvertedLeads,
      totalApprovedLogins,
      todayApprovedLogins,
      weekApprovedLogins,
      days15ApprovedLogins,
      days30ApprovedLogins,
      monthApprovedLogins,
      threeMonthApprovedLogins,
      sixMonthApprovedLogins,
      yearApprovedLogins,
    ] = await Promise.all([
      // Lifetime (all time)
      countConvertedInRange(),
      // Today
      countConvertedInRange(startOfToday),
      // Last 7 days (excluding today)
      countConvertedInRange(startOfLast7Days, startOfToday),
      // Last 15 days (excluding today)
      countConvertedInRange(startOfLast15Days, startOfToday),
      // Last 30 days (excluding today)
      countConvertedInRange(startOfLast30Days, startOfToday),
      // This month (from 1st of month through today)
      countConvertedInRange(firstDayOfMonth),
      // Last 3 months (calendar window from first day of month-2 to today)
      countConvertedInRange(startOfLast3Months),
      // Last 6 months (calendar window from first day of month-5 to today)
      countConvertedInRange(startOfLast6Months),
      // This year (from Jan 1st through today)
      countConvertedInRange(firstDayOfYear),

      // Approved client logins – same buckets
      countApprovedLoginsInRange(),
      countApprovedLoginsInRange(startOfToday),
      countApprovedLoginsInRange(startOfLast7Days, startOfToday),
      countApprovedLoginsInRange(startOfLast15Days, startOfToday),
      countApprovedLoginsInRange(startOfLast30Days, startOfToday),
      countApprovedLoginsInRange(firstDayOfMonth),
      countApprovedLoginsInRange(startOfLast3Months),
      countApprovedLoginsInRange(startOfLast6Months),
      countApprovedLoginsInRange(firstDayOfYear),
    ]);

    const stats = {
      conversions: {
        lifetime: totalConvertedLeads,
        thisMonth: monthConvertedLeads,
        today: todayConvertedLeads,
        last7Days: weekConvertedLeads,
        last15Days: days15ConvertedLeads,
        last30Days: days30ConvertedLeads,
        last3Months: threeMonthConvertedLeads,
        last6Months: sixMonthConvertedLeads,
        thisYear: yearConvertedLeads,
      },
      approvedLogins: {
        lifetime: totalApprovedLogins,
        thisMonth: monthApprovedLogins,
        today: todayApprovedLogins,
        last7Days: weekApprovedLogins,
        last15Days: days15ApprovedLogins,
        last30Days: days30ApprovedLogins,
        last3Months: threeMonthApprovedLogins,
        last6Months: sixMonthApprovedLogins,
        thisYear: yearApprovedLogins,
      },
    };

    logger.info({ userId, stats }, "User conversion statistics retrieved");
    return stats;
  },
};
