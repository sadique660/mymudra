// src/modules/gallery/gallery.service.ts
import { prisma } from "../../shared/utils/prismaClient.js";
import { logger } from "../../shared/utils/logger.js";

export const GalleryService = {
  async createItem(input: {
    type: "IMAGE" | "VIDEO";
    title: string;
    filePath: string;
    thumbnailPath: string;
  }) {
    logger.info({ input }, "Creating gallery item");

    const item = await prisma.galleryItem.create({
      data: {
        type: input.type,
        title: input.title,
        filePath: input.filePath,
        thumbnailPath: input.thumbnailPath,
      },
    });

    logger.info({ id: item.id }, "Gallery item created");
    return item;
  },

  async getLatest(limit: number) {
    return prisma.galleryItem.findMany({
      where: { isActive: true },
      orderBy: { createdAt: "desc" },
      take: limit,
    });
  },

  async getAll(options?: { page?: number; pageSize?: number }) {
    const page = options?.page && options.page > 0 ? options.page : 1;
    const pageSize = options?.pageSize && options.pageSize > 0 ? options.pageSize : 24;
    const skip = (page - 1) * pageSize;

    const [items, total] = await Promise.all([
      prisma.galleryItem.findMany({
        where: { isActive: true },
        orderBy: { createdAt: "desc" },
        skip,
        take: pageSize,
      }),
      prisma.galleryItem.count({ where: { isActive: true } }),
    ]);

    return {
      items,
      pagination: {
        page,
        pageSize,
        total,
        totalPages: Math.ceil(total / pageSize),
      },
    };
  },

  async getAllForAdmin(options?: { page?: number; pageSize?: number; includeInactive?: boolean }) {
    const page = options?.page && options.page > 0 ? options.page : 1;
    const pageSize = options?.pageSize && options.pageSize > 0 ? options.pageSize : 24;
    const skip = (page - 1) * pageSize;

    const where = options?.includeInactive ? {} : { isActive: true };

    const [items, total] = await Promise.all([
      prisma.galleryItem.findMany({
        where,
        orderBy: { createdAt: "desc" },
        skip,
        take: pageSize,
      }),
      prisma.galleryItem.count({ where }),
    ]);

    return {
      items,
      pagination: {
        page,
        pageSize,
        total,
        totalPages: Math.ceil(total / pageSize),
      },
    };
  },

  async getById(id: string) {
    return prisma.galleryItem.findUnique({ where: { id } });
  },

  async updateItem(id: string, data: { title?: string; isActive?: boolean }) {
    logger.info({ id, data }, "Updating gallery item");

    const item = await prisma.galleryItem.update({
      where: { id },
      data,
    });

    logger.info({ id: item.id }, "Gallery item updated");
    return item;
  },

  async deleteItem(id: string) {
    logger.info({ id }, "Deleting gallery item");

    const item = await prisma.galleryItem.findUnique({ where: { id } });
    if (!item) {
      return null;
    }

    await prisma.galleryItem.delete({ where: { id } });

    logger.info({ id }, "Gallery item deleted");
    return item;
  },
};
