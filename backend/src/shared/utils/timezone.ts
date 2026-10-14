// src/shared/utils/timezone.ts
// IST (Indian Standard Time) is UTC+5:30
// All functions work independently of server's local timezone

const IST_OFFSET_MS = 19800000; // 5.5 hours in milliseconds (5 * 60 * 60 * 1000 + 30 * 60 * 1000)

/**
 * Get current date/time in IST timezone (server-location independent)
 * @returns Date object representing IST time
 */
export function getISTDate(): Date {
  // Get current UTC time in milliseconds, add IST offset
  return new Date(Date.now() + IST_OFFSET_MS);
}

/**
 * Convert any date to IST timezone (server-location independent)
 * @param date - Date to convert (defaults to current date)
 * @returns Date object adjusted to IST
 */
export function toIST(date?: Date | string): Date {
  const inputDate = date ? new Date(date) : new Date();
  // Get UTC timestamp, add IST offset
  return new Date(inputDate.getTime() + IST_OFFSET_MS);
}

/**
 * Get UTC timestamp for IST start of day (00:00:00 IST)
 * This is what should be stored in the database
 * @param date - Date to get start of day for (defaults to today)
 * @returns Date object in UTC representing start of day in IST
 */
export function getISTStartOfDayUTC(date?: Date | string): Date {
  const istDate = date ? toIST(date) : getISTDate();
  // Get the IST date components
  const year = istDate.getUTCFullYear();
  const month = istDate.getUTCMonth();
  const day = istDate.getUTCDate();
  // Create UTC date for start of IST day (subtract IST offset to get UTC)
  return new Date(Date.UTC(year, month, day, 0, 0, 0, 0) - IST_OFFSET_MS);
}

/**
 * Get start of day in IST (00:00:00) - for display purposes
 * @param date - Date to get start of day for (defaults to today)
 * @returns Date object set to start of day in IST
 */
export function getISTStartOfDay(date?: Date | string): Date {
  const istDate = date ? toIST(date) : getISTDate();
  const year = istDate.getUTCFullYear();
  const month = istDate.getUTCMonth();
  const day = istDate.getUTCDate();
  return new Date(Date.UTC(year, month, day, 0, 0, 0, 0));
}

/**
 * Get end of day in IST (23:59:59.999) - for display purposes
 * @param date - Date to get end of day for (defaults to today)
 * @returns Date object set to end of day in IST
 */
export function getISTEndOfDay(date?: Date | string): Date {
  const istDate = date ? toIST(date) : getISTDate();
  const year = istDate.getUTCFullYear();
  const month = istDate.getUTCMonth();
  const day = istDate.getUTCDate();
  return new Date(Date.UTC(year, month, day, 23, 59, 59, 999));
}

/**
 * Get today's date string in IST (YYYY-MM-DD format)
 * @returns String in YYYY-MM-DD format
 */
export function getISTDateString(): string {
  const istDate = getISTDate();
  const year = istDate.getUTCFullYear();
  const month = String(istDate.getUTCMonth() + 1).padStart(2, '0');
  const day = String(istDate.getUTCDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

/**
 * Parse an incoming datetime string from mobile app as IST
 * Mobile app sends local IST datetime which gets converted to UTC in ISO string
 * We need to interpret it back as IST by removing the timezone offset
 * 
 * Example: User selects Nov 6, 10:00 AM IST
 * - Mobile sends: "2025-11-06T04:30:00.000Z" (10:00 AM IST converted to UTC)
 * - We want to store: "2025-11-06T10:00:00.000Z" (10:00 AM as if it were UTC)
 * 
 * @param dateString - ISO datetime string from mobile app
 * @returns Date object representing IST time as UTC
 */
export function parseISTDateTime(dateString: string): Date {
  // Parse the UTC datetime that came from mobile
  const utcDate = new Date(dateString);
  
  // Add IST offset to get back the original IST time
  // Then represent it as UTC for storage
  return new Date(utcDate.getTime() + IST_OFFSET_MS);
}
