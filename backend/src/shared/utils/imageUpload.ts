// src/shared/utils/imageUpload.ts
import multer from 'multer';
import sharp from 'sharp';
import path from 'path';
import fs from 'fs/promises';
import type { Request } from 'express';

// Upload directory structure: /uploads/field-visits/{year}/{month}/
const UPLOAD_BASE_DIR = 'uploads/field-visits';

// Profile picture upload directory: /uploads/profile-pictures/
const PROFILE_PICTURES_DIR = 'uploads/profile-pictures';

// Gallery upload base directory: /uploads/gallery/{year}/{month}/
const GALLERY_BASE_DIR = 'uploads/gallery';

// Client documents base directory: /uploads/client-documents/{year}/{month}/
const CLIENT_DOCS_BASE_DIR = 'uploads/client-documents';

// Ensure upload directories exist
async function ensureUploadDir(relativePath: string) {
  const fullPath = path.join(process.cwd(), relativePath);
  await fs.mkdir(fullPath, { recursive: true });
  return fullPath;
}

// Get upload path for current date (field visits)
function getUploadPath(): string {
  const now = new Date();
  const year = now.getFullYear();
  const month = String(now.getMonth() + 1).padStart(2, '0');
  return path.join(UPLOAD_BASE_DIR, String(year), month);
}

// Multer configuration for temporary storage
const storage = multer.memoryStorage(); // Store in memory for processing

export const uploadFieldVisitImage = multer({
  storage,
  limits: {
    fileSize: 10 * 1024 * 1024, // 10MB max
  },
  fileFilter: (req: Request, file: Express.Multer.File, cb: multer.FileFilterCallback) => {
    // Accept only image files
    if (file.mimetype.startsWith('image/')) {
      cb(null, true);
    } else {
      cb(new Error('Only image files are allowed'));
    }
  },
});

// Multer instance for profile picture uploads (same config, different usage)
export const uploadProfileImage = multer({
  storage,
  limits: {
    fileSize: 5 * 1024 * 1024, // 5MB max for profile pictures
  },
  fileFilter: (req: Request, file: Express.Multer.File, cb: multer.FileFilterCallback) => {
    if (file.mimetype.startsWith('image/')) {
      cb(null, true);
    } else {
      cb(new Error('Only image files are allowed'));
    }
  },
});

// Multer instance for gallery media (images and videos)
export const uploadGalleryMedia = multer({
  storage,
  limits: {
    fileSize: 50 * 1024 * 1024, // 50MB max for gallery items
  },
  fileFilter: (req: Request, file: Express.Multer.File, cb: multer.FileFilterCallback) => {
    if (file.mimetype.startsWith('image/') || file.mimetype.startsWith('video/')) {
      cb(null, true);
    } else {
      cb(new Error('Only image and video files are allowed'));
    }
  },
});

// Multer instance for client login documents (PDF, Word, images)
const allowedDocMimeTypes = [
  'application/pdf',
  'application/msword',
  'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
];

export const uploadClientDocuments = multer({
  storage,
  limits: {
    fileSize: 20 * 1024 * 1024, // 20MB max per document
  },
  fileFilter: (req: Request, file: Express.Multer.File, cb: multer.FileFilterCallback) => {
    if (file.mimetype.startsWith('image/') || allowedDocMimeTypes.includes(file.mimetype)) {
      cb(null, true);
    } else {
      cb(new Error('Only PDF, Word documents, and image files are allowed'));
    }
  },
});

// Process and save image with compression
export async function processAndSaveImage(
  buffer: Buffer,
  fieldVisitId: string,
  format: 'webp' | 'avif' = 'avif' // AVIF for better quality and smaller size
): Promise<string> {
  try {
    const uploadPath = getUploadPath();
    await ensureUploadDir(uploadPath);

    const filename = `${fieldVisitId}.${format}`;
    const relativePath = path.join(uploadPath, filename);
    console.log("relativePath in backend: ",relativePath);
    const fullPath = path.join(process.cwd(), relativePath);
    console.log("fullPath in backend: ",fullPath);

    // Process image with Sharp
    const sharpInstance = sharp(buffer);

    if (format === 'avif') {
      // AVIF: Better quality, smaller size, but slower processing
      await sharpInstance
        .rotate() // Auto-rotate based on EXIF orientation
        .resize(1920, 1920, {
          fit: 'inside', // Maintain aspect ratio
          withoutEnlargement: true, // Don't upscale smaller images
        })
        .avif({
          quality: 80, // Good balance between quality and size
          effort: 4, // Compression effort (0-9, higher = slower but smaller)
        })
        .toFile(fullPath);
    } else {
      // WebP: Faster processing, good compression
      await sharpInstance
        .rotate()
        .resize(1920, 1920, {
          fit: 'inside',
          withoutEnlargement: true,
        })
        .webp({
          quality: 85,
          effort: 4,
        })
        .toFile(fullPath);
    }

    // Return relative path for storage in database
    const now = new Date();
    const year = now.getFullYear();
    const month = String(now.getMonth() + 1).padStart(2, '0');
    console.log("in return image url ",`field-visits/${year}/${month}/${filename}`);
    return `field-visits/${year}/${month}/${filename}`; // Return server-compatible path without uploads/ prefix
  } catch (error) {
    console.error('Error processing image:', error);
    throw new Error('Failed to process image');
  }
}

// Process and save profile picture for a user
export async function processAndSaveProfileImage(
  buffer: Buffer,
  userId: string,
  format: 'webp' | 'avif' = 'avif',
): Promise<string> {
  try {
    // Ensure base directory exists
    await ensureUploadDir(PROFILE_PICTURES_DIR);

    const filename = `${userId}.${format}`;
    // Use forward slashes for the stored relative path so it is URL-safe
    const relativePath = `profile-pictures/${filename}`;
    const fullPath = path.join(process.cwd(), 'uploads', 'profile-pictures', filename);

    const sharpInstance = sharp(buffer);

    if (format === 'avif') {
      await sharpInstance
        .rotate()
        .resize(512, 512, {
          fit: 'cover',
          withoutEnlargement: true,
        })
        .avif({
          quality: 80,
          effort: 4,
        })
        .toFile(fullPath);
    } else {
      await sharpInstance
        .rotate()
        .resize(512, 512, {
          fit: 'cover',
          withoutEnlargement: true,
        })
        .webp({
          quality: 85,
          effort: 4,
        })
        .toFile(fullPath);
    }

    return relativePath;
  } catch (error) {
    console.error('Error processing profile image:', error);
    throw new Error('Failed to process profile image');
  }
}

// Save a raw client document (PDF / Word / image) to disk under uploads/client-documents/{year}/{month}/
export async function saveClientDocumentFile(
  file: Express.Multer.File,
): Promise<{ relativePath: string; mimeType: string; size: number }> {
  const now = new Date();
  const year = now.getFullYear();
  const month = String(now.getMonth() + 1).padStart(2, '0');

  const baseDir = path.join(process.cwd(), CLIENT_DOCS_BASE_DIR, String(year), month);
  await fs.mkdir(baseDir, { recursive: true });

  // Build a safe relative path that fits within the 191-character VARCHAR limit
  const baseRelativeDir = path
    .join('client-documents', String(year), month)
    .replace(/\\/g, '/');

  const maxPathLength = 191;
  const prefix = `${baseRelativeDir}/`;

  const timestamp = Date.now();
  const ext = path.extname(file.originalname) || '';
  const rawBaseName = path.basename(file.originalname, ext).replace(/[^a-zA-Z0-9-_]+/g, '-');

  const maxBaseNameLength = Math.max(
    1,
    maxPathLength - prefix.length - `${timestamp}-`.length - ext.length,
  );

  const safeBaseName = (rawBaseName || 'document').slice(0, maxBaseNameLength);
  const filename = `${timestamp}-${safeBaseName}${ext}`;

  const relativePath = `${prefix}${filename}`;
  const fullPath = path.join(process.cwd(), 'uploads', relativePath);

  await fs.writeFile(fullPath, file.buffer);

  return {
    relativePath,
    mimeType: file.mimetype,
    size: file.size,
  };
}

// Delete image file
export async function deleteImage(imagePath: string): Promise<void> {
  try {
    const fullPath = path.join(process.cwd(), `uploads/${imagePath}`);
    await fs.unlink(fullPath);
  } catch (error) {
    console.error('Error deleting image:', error);
    // Don't throw error if file doesn't exist
  }
}
