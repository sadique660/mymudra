// src/modules/field-visits/fieldVisits.service.ts
import { FieldVisitsRepo } from "./fieldVisits.repo.js";
import type { CreateFieldVisitInput } from "./dto/fieldVisit.dto.js";
import { logger } from "../../shared/utils/logger.js";
import { getISTDate, toIST } from "../../shared/utils/timezone.js";

export const FieldVisitsService = {
  async createFieldVisit(input: CreateFieldVisitInput, userId: string, imagePath?: string) {
    logger.info({ input, userId }, "Creating field visit");

    const visitData: any = {
      agentId: userId,
      clientFirstName: input.clientFirstName,
      clientLastName: input.clientLastName,
      clientLocation: input.clientLocation,
      status: input.status || "PENDING",
    };

    // Add optional fields only if defined
    if (input.latitude !== undefined) visitData.latitude = input.latitude;
    if (input.longitude !== undefined) visitData.longitude = input.longitude;
    if (input.locationString !== undefined) visitData.locationString = input.locationString;
    if (input.loanTypeId !== undefined) visitData.loanTypeId = input.loanTypeId;
    if (imagePath !== undefined) visitData.imagePath = imagePath;

    const created = await FieldVisitsRepo.create(visitData);
    logger.info({ visitId: created.id }, "Field visit created successfully");
    return created;
  },

  async getFieldVisitsByUser(userId: string) {
    return FieldVisitsRepo.findByAgentId(userId);
  },

  async getFieldVisitById(id: string) {
    const visit = await FieldVisitsRepo.findById(id);
    if (!visit) throw new Error("Field visit not found");
    return visit;
  },

  async updateFieldVisit(id: string, updates: Partial<CreateFieldVisitInput>) {
    logger.info({ visitId: id, updates }, "Updating field visit");

    const existing = await this.getFieldVisitById(id);

    // Filter out undefined values for exactOptionalPropertyTypes
    const updateData: any = {};
    if (updates.clientFirstName !== undefined) updateData.clientFirstName = updates.clientFirstName;
    if (updates.clientLastName !== undefined) updateData.clientLastName = updates.clientLastName;
    if (updates.clientLocation !== undefined) updateData.clientLocation = updates.clientLocation;
    if (updates.status !== undefined) updateData.status = updates.status;
    if (updates.loanTypeId !== undefined) updateData.loanTypeId = updates.loanTypeId;
    if (updates.latitude !== undefined) updateData.latitude = updates.latitude;
    if (updates.longitude !== undefined) updateData.longitude = updates.longitude;
    if (updates.locationString !== undefined) updateData.locationString = updates.locationString;

    const updated = await FieldVisitsRepo.update(id, updateData);
    
    logger.info({ visitId: id }, "Field visit updated successfully");
    return updated;
  },

  // For admin panel - get all field visits with filters
  async getAllFieldVisits(filters?: {
    agentId?: string;
    status?: string;
    loanTypeId?: string;
    dateFrom?: string;
    dateTo?: string;
  }) {
    // Filter out undefined values for exactOptionalPropertyTypes
    const repoFilters: any = {};
    if (filters?.agentId) repoFilters.agentId = filters.agentId;
    if (filters?.status) repoFilters.status = filters.status;
    if (filters?.loanTypeId) repoFilters.loanTypeId = filters.loanTypeId;
    if (filters?.dateFrom) repoFilters.dateFrom = new Date(filters.dateFrom);
    if (filters?.dateTo) repoFilters.dateTo = new Date(filters.dateTo);
    
    return FieldVisitsRepo.findAll(repoFilters);
  },
};

