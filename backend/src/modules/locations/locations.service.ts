// src/modules/locations/locations.service.ts
import { LocationsRepo } from "./locations.repo.js";
import type { CreateLocationInput, UpdateLocationInput } from "./dto/location.dto.js";
import { logger } from "../../shared/utils/logger.js";

export const LocationsService = {
  async createLocation(input: CreateLocationInput) {
    logger.info({ input }, "Creating new location");

    // Check for existing location by name only (since type field was removed)
    const existing = await LocationsRepo.findByNameAndType(input.name, "");
    if (existing) throw new Error("Location with this name already exists");

    const created = await LocationsRepo.create(input);
    logger.info({ locationId: created.id }, "Location created successfully");
    return created;
  },

  async getLocations(type?: string, skip?: number, take?: number) {
    return LocationsRepo.findAll(type, skip, take);
  },

  async getLocationById(id: string) {
    const location = await LocationsRepo.findById(id);
    if (!location) throw new Error("Location not found");
    return location;
  },

  async updateLocation(id: string, updates: UpdateLocationInput) {
    logger.info({ locationId: id, updates }, "Updating location");

    const existing = await this.getLocationById(id);
    const updated = await LocationsRepo.update(id, updates);
    logger.info({ locationId: id }, "Location updated successfully");
    return updated;
  },

  async deleteLocation(id: string) {
    logger.info({ locationId: id }, "Deleting location");

    const existing = await this.getLocationById(id);
    await LocationsRepo.delete(id);
    logger.info({ locationId: id }, "Location deleted successfully");
  },

  async toggleLocationActive(id: string) {
    logger.info({ locationId: id }, "Toggling location active status");

    const location = await this.getLocationById(id);
    const newStatus = !location.isActive;

    const updated = await LocationsRepo.update(id, { isActive: newStatus });
    logger.info({ locationId: id, isActive: newStatus }, "Location active status toggled successfully");
    return updated;
  },

  async getLocationsByParent(parentId: string) {
    return LocationsRepo.findByParentId(parentId);
  },
};
