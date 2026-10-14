// src/modules/work-locations/workLocations.repo.ts
import { prisma } from "../../shared/utils/prismaClient.js";
import type { CreateWorkLocationInput, UpdateWorkLocationInput } from "./dto/workLocation.dto.js";

export const WorkLocationsRepo = {
async create(input: CreateWorkLocationInput) {
  return prisma.location.create({
    data: {
      name: input.name,
      address: input.address ?? null,
      city: input.city ?? null,
      state: input.state ?? null,
      pincode: input.pincode ?? null,
      country: input.country ?? null,
      latitude: input.latitude ?? null,
      longitude: input.longitude ?? null,
      isActive: input.isActive ?? false,
    },
  });
},

  async findAll() {
    return prisma.location.findMany({
      include: { users: { select: { name: true, email: true } } },
      orderBy: { createdAt: "desc" },
    });
  },

  async findById(id: string) {
    return prisma.location.findUnique({
      where: { id },
      include: { users: { select: { name: true, email: true } } },
    });
  },

  async findByName(name: string) {
    return prisma.location.findFirst({
      where: { name },
    });
  },

  async update(id: string, updates: UpdateWorkLocationInput) {
    // Filter out undefined values to comply with exactOptionalPropertyTypes
    const updateData: Record<string, any> = {};
    
    if (updates.name !== undefined) updateData.name = updates.name;
    if (updates.address !== undefined) updateData.address = updates.address;
    if (updates.city !== undefined) updateData.city = updates.city;
    if (updates.state !== undefined) updateData.state = updates.state;
    if (updates.pincode !== undefined) updateData.pincode = updates.pincode;
    if (updates.country !== undefined) updateData.country = updates.country;
    if (updates.latitude !== undefined) updateData.latitude = updates.latitude;
    if (updates.longitude !== undefined) updateData.longitude = updates.longitude;
    if (updates.isActive !== undefined) updateData.isActive = updates.isActive;

    return prisma.location.update({
      where: { id },
      data: updateData,
    });
  },

  async delete(id: string) {
    return prisma.location.delete({
      where: { id },
    });
  },
};
