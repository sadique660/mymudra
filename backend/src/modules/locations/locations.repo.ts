// src/modules/locations/locations.repo.ts
import { prisma } from "../../shared/utils/prismaClient.js";
import type { CreateLocationInput, UpdateLocationInput } from "./dto/location.dto.js";

export const LocationsRepo = {
  async create(input: CreateLocationInput) {
    return prisma.location.create({
      data: {
        name: input.name,
        address: input.address || null,
        city: input.city || null,
        state: input.state || null,
        pincode: input.pincode || null,
        country: input.country || null,
        latitude: input.latitude || null,
        longitude: input.longitude || null,
      },
    });
  },

  async findAll(type?: string, skip?: number, take?: number) {
    return prisma.location.findMany({
      include: { 
        users: true,
        _count: {
          select: { users: true }
        }
      },
      orderBy: { name: "asc" },
      skip: skip ?? 0,
      take: take ?? 50,
    });
  },

  async findById(id: string) {
    return prisma.location.findUnique({
      where: { id },
      include: { 
        users: true,
        _count: {
          select: { users: true }
        }
      },
    });
  },

  async findByNameAndType(name: string, type: string) {
    return prisma.location.findFirst({
      where: { name },
    });
  },

  async update(id: string, updates: UpdateLocationInput) {
    const updateData: any = {};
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
      include: { 
        users: true,
        _count: {
          select: { users: true }
        }
      },
    });
  },

  async delete(id: string) {
    return prisma.location.delete({
      where: { id },
    });
  },

  async findByParentId(parentId: string) {
    return prisma.location.findMany({
      orderBy: { name: "asc" },
    });
  },

  async toggleLocationActive(id: string) {
    const location = await this.findById(id);
    if (!location) throw new Error("Location not found");

    const newStatus = !location.isActive;

    return prisma.location.update({
      where: { id },
      data: { isActive: newStatus },
      include: { 
        users: true,
        _count: {
          select: { users: true }
        }
      },
    });
  },
};
