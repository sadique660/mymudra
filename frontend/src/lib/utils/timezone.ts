// lib/utils/timezone.ts
// IST (Indian Standard Time) is UTC+5:30
// Frontend timezone utilities to work with backend IST timezone

/**
 * Format a date string or Date object to IST locale string
 * @param date - Date string or Date object from backend (already in IST)
 * @param options - Intl.DateTimeFormat options
 * @returns Formatted date string in IST
 */
export function formatISTDate(
  date: string | Date | null | undefined,
  options?: Intl.DateTimeFormatOptions
): string {
  if (!date) return 'N/A';
  
  try {
    const dateObj = typeof date === 'string' ? new Date(date) : date;
    
    // Default options for IST formatting
    const defaultOptions: Intl.DateTimeFormatOptions = {
      timeZone: 'Asia/Kolkata',
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      ...options,
    };
    
    return new Intl.DateTimeFormat('en-IN', defaultOptions).format(dateObj);
  } catch (error) {
    return 'Invalid Date';
  }
}

/**
 * Format a date string or Date object to IST in dd/mm/yyyy format
 * Intended mainly for tabular displays where a compact date is needed.
 */
export function formatISTDateDMY(date: string | Date | null | undefined): string {
  if (!date) return 'N/A';

  try {
    const dateObj = typeof date === 'string' ? new Date(date) : date;

    return new Intl.DateTimeFormat('en-GB', {
      timeZone: 'Asia/Kolkata',
      day: '2-digit',
      month: '2-digit',
      year: 'numeric',
    }).format(dateObj);
  } catch (error) {
    return 'Invalid Date';
  }
}

/**
 * Format a date/time string to IST with time
 * @param date - Date string or Date object from backend (already in IST)
 * @returns Formatted date and time string in IST
 */
export function formatISTDateTime(date: string | Date | null | undefined): string {
  if (!date) return 'N/A';
  
  return formatISTDate(date, {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
    hour12: true,
  });
}

/**
 * Format time only in IST
 * @param date - Date string or Date object from backend (already in IST)
 * @returns Formatted time string in IST
 */
export function formatISTTime(date: string | Date | null | undefined): string {
  if (!date) return 'N/A';
  
  return formatISTDate(date, {
    hour: '2-digit',
    minute: '2-digit',
    hour12: true,
  });
}

/**
 * Get date in YYYY-MM-DD format for API calls
 * Since backend expects IST dates, we send the date as-is from the date picker
 * @param date - Date object from date picker
 * @returns Date string in YYYY-MM-DD format
 */
export function toISODateString(date: Date): string {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

/**
 * Format relative time (e.g., "2 hours ago", "3 days ago")
 * @param date - Date string or Date object
 * @returns Relative time string
 */
export function formatRelativeTime(date: string | Date | null | undefined): string {
  if (!date) return 'N/A';
  
  try {
    const dateObj = typeof date === 'string' ? new Date(date) : date;
    const now = new Date();
    const diffMs = now.getTime() - dateObj.getTime();
    const diffSec = Math.floor(diffMs / 1000);
    const diffMin = Math.floor(diffSec / 60);
    const diffHour = Math.floor(diffMin / 60);
    const diffDay = Math.floor(diffHour / 24);
    
    if (diffSec < 60) return 'Just now';
    if (diffMin < 60) return `${diffMin} minute${diffMin !== 1 ? 's' : ''} ago`;
    if (diffHour < 24) return `${diffHour} hour${diffHour !== 1 ? 's' : ''} ago`;
    if (diffDay < 7) return `${diffDay} day${diffDay !== 1 ? 's' : ''} ago`;
    
    return formatISTDate(dateObj);
  } catch (error) {
    return 'Invalid Date';
  }
}

/**
 * Check if a date is today (in IST)
 * @param date - Date string or Date object
 * @returns boolean
 */
export function isToday(date: string | Date | null | undefined): boolean {
  if (!date) return false;
  
  try {
    const dateObj = typeof date === 'string' ? new Date(date) : date;
    const today = new Date();
    
    // Use IST timezone for comparison
    const dateIST = new Intl.DateTimeFormat('en-IN', {
      timeZone: 'Asia/Kolkata',
      year: 'numeric',
      month: '2-digit',
      day: '2-digit',
    }).format(dateObj);
    
    const todayIST = new Intl.DateTimeFormat('en-IN', {
      timeZone: 'Asia/Kolkata',
      year: 'numeric',
      month: '2-digit',
      day: '2-digit',
    }).format(today);
    
    return dateIST === todayIST;
  } catch (error) {
    return false;
  }
}
