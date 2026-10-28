import { api } from '@/shared/api/api';

export type GalleryItemType = 'IMAGE' | 'VIDEO';

export interface GalleryItem {
  id: string;
  type: GalleryItemType;
  title: string;
  filePath: string;
  thumbnailPath: string;
  isActive: boolean;
  createdAt: string;
}

export interface GalleryListResponse {
  items: GalleryItem[];
  total: number;
  page: number;
  pageSize: number;
  totalPages: number;
}

export function normalizeGalleryTitle(title: string): string {
  return title.replace(/my\s*mudra[a]*(?:\s*fincorp(?:\s*(?:limited|pvt\.?(?:\s*limited)?|india))?)?/gi, 'Multico Financial Services');
}

function normalizeGalleryItem(item: GalleryItem): GalleryItem {
  return { ...item, title: normalizeGalleryTitle(item.title) };
}

export async function fetchLatestGalleryItems(limit: number = 8): Promise<GalleryItem[]> {
  const response = await api.get<{ items: GalleryItem[] }>(`/gallery`, {
    params: { limit },
  });
  return response.data.items.map(normalizeGalleryItem);
}

export async function fetchGalleryItems(page: number = 1, pageSize: number = 12): Promise<GalleryListResponse> {
  const response = await api.get<{
    items: GalleryItem[];
    pagination: {
      page: number;
      pageSize: number;
      total: number;
      totalPages: number;
    };
  }>(`/gallery`, {
    params: { page, pageSize },
  });

  const { items, pagination } = response.data;
  return {
    items: items.map(normalizeGalleryItem),
    total: pagination.total,
    page: pagination.page,
    pageSize: pagination.pageSize,
    totalPages: pagination.totalPages,
  };
}

export async function uploadGalleryItem(data: {
  title: string;
  type: GalleryItemType;
  file: File;
}): Promise<GalleryItem> {
  const formData = new FormData();
  formData.append('title', data.title);
  formData.append('type', data.type);
  formData.append('file', data.file);

  const response = await api.post<{ item: GalleryItem }>('/gallery', formData, {
    headers: { 'Content-Type': 'multipart/form-data' },
  });

  return normalizeGalleryItem(response.data.item);
}

export async function fetchAdminGalleryItems(
  page: number = 1,
  pageSize: number = 20,
  includeInactive: boolean = false,
): Promise<GalleryListResponse> {
  const response = await api.get<{
    items: GalleryItem[];
    pagination: {
      page: number;
      pageSize: number;
      total: number;
      totalPages: number;
    };
  }>('/gallery/admin', {
    params: { page, pageSize, includeInactive },
  });

  const { items, pagination } = response.data;
  return {
    items: items.map(normalizeGalleryItem),
    total: pagination.total,
    page: pagination.page,
    pageSize: pagination.pageSize,
    totalPages: pagination.totalPages,
  };
}

export async function updateGalleryItem(
  id: string,
  data: { title?: string; isActive?: boolean },
): Promise<GalleryItem> {
  const response = await api.patch<{ item: GalleryItem }>(`/gallery/${id}`, data);
  return normalizeGalleryItem(response.data.item);
}

export async function deleteGalleryItem(id: string): Promise<void> {
  await api.delete(`/gallery/${id}`);
}
