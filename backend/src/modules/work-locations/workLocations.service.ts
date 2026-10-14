// src/modules/work-locations/workLocations.service.ts
import { WorkLocationsRepo } from "./workLocations.repo.js";
import type { CreateWorkLocationInput } from "./dto/workLocation.dto.js";
import { logger } from "../../shared/utils/logger.js";

export const WorkLocationsService = {
  async createWorkLocation(input: CreateWorkLocationInput) {
    logger.info({ input }, "Creating new work location");

    const existing = await WorkLocationsRepo.findByName(input.name);
    if (existing) throw new Error("Work location with this name already exists");

    const created = await WorkLocationsRepo.create(input);
    logger.info({ workLocationId: created.id }, "Work location created successfully");
    return created;
  },

  async getWorkLocations() {
    return WorkLocationsRepo.findAll();
  },

  async getWorkLocationById(id: string) {
    const location = await WorkLocationsRepo.findById(id);
    if (!location) throw new Error("Work location not found");
    return location;
  },

  async updateWorkLocation(id: string, updates: Partial<CreateWorkLocationInput>) {
    logger.info({ workLocationId: id, updates }, "Updating work location");

    const existing = await this.getWorkLocationById(id);
    const updated = await WorkLocationsRepo.update(id, updates);
    logger.info({ workLocationId: id }, "Work location updated successfully");
    return updated;
  },

  async deleteWorkLocation(id: string) {
    logger.info({ workLocationId: id }, "Deleting work location");

    const existing = await this.getWorkLocationById(id);
    await WorkLocationsRepo.delete(id);
    logger.info({ workLocationId: id }, "Work location deleted successfully");
  },

  // async assignManager(id: string, managerId: string) {
  //   logger.info({ workLocationId: id, managerId }, "Assigning manager to work location");

  //   const location = await this.getWorkLocationById(id);
  //   const updated = await WorkLocationsRepo.update(id, { managerId });
  //   logger.info({ workLocationId: id }, "Manager assigned successfully");
  //   return updated;
  // },
};
