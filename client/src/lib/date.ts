// Common timezone options for the dropdown
export const TIMEZONE_OPTIONS = [
  { value: "UTC", label: "UTC (Coordinated Universal Time)" },
  { value: "America/New_York", label: "Eastern Time (ET)" },
  { value: "America/Chicago", label: "Central Time (CT)" },
  { value: "America/Denver", label: "Mountain Time (MT)" },
  { value: "America/Los_Angeles", label: "Pacific Time (PT)" },
  { value: "America/Anchorage", label: "Alaska Time (AKT)" },
  { value: "Pacific/Honolulu", label: "Hawaii Time (HT)" },
  { value: "America/Phoenix", label: "Arizona (MST)" },
  { value: "Europe/London", label: "London (GMT/BST)" },
  { value: "Europe/Paris", label: "Central European Time (CET)" },
  { value: "Europe/Berlin", label: "Berlin (CET)" },
  { value: "Asia/Tokyo", label: "Japan Standard Time (JST)" },
  { value: "Asia/Shanghai", label: "China Standard Time (CST)" },
  { value: "Asia/Kolkata", label: "India Standard Time (IST)" },
  { value: "Australia/Sydney", label: "Australian Eastern Time (AEST)" },
];

export function formatDate(date: Date | string | null | undefined, timezone: string = "UTC"): string {
  if (!date) return "Not scheduled";
  
  const dateObj = typeof date === "string" ? new Date(date) : date;
  
  if (isNaN(dateObj.getTime())) return "Invalid date";
  
  return dateObj.toLocaleDateString("en-US", {
    timeZone: timezone,
    year: "numeric",
    month: "short",
    day: "numeric",
  });
}

export function formatDateTime(date: Date | string | null | undefined, timezone: string = "UTC"): string {
  if (!date) return "Not scheduled";
  
  const dateObj = typeof date === "string" ? new Date(date) : date;
  
  if (isNaN(dateObj.getTime())) return "Invalid date";
  
  return dateObj.toLocaleDateString("en-US", {
    timeZone: timezone,
    year: "numeric",
    month: "short",
    day: "numeric",
    hour: "numeric",
    minute: "2-digit",
  });
}

export function formatTime(date: Date | string | null | undefined, timezone: string = "UTC"): string {
  if (!date) return "";
  
  const dateObj = typeof date === "string" ? new Date(date) : date;
  
  if (isNaN(dateObj.getTime())) return "";
  
  return dateObj.toLocaleTimeString("en-US", {
    timeZone: timezone,
    hour: "numeric",
    minute: "2-digit",
  });
}

export function formatDateShort(date: Date | string | null | undefined, timezone: string = "UTC"): string {
  if (!date) return "";
  
  const dateObj = typeof date === "string" ? new Date(date) : date;
  
  if (isNaN(dateObj.getTime())) return "";
  
  return dateObj.toLocaleDateString("en-US", {
    timeZone: timezone,
    month: "numeric",
    day: "numeric",
    year: "2-digit",
  });
}

export function formatMonthDay(date: Date | string | null | undefined, timezone: string = "UTC"): string {
  if (!date) return "";
  
  const dateObj = typeof date === "string" ? new Date(date) : date;
  
  if (isNaN(dateObj.getTime())) return "";
  
  return dateObj.toLocaleDateString("en-US", {
    timeZone: timezone,
    month: "short",
    day: "numeric",
  });
}

export function formatFullDate(date: Date | string | null | undefined, timezone: string = "UTC"): string {
  if (!date) return "Not scheduled";
  
  const dateObj = typeof date === "string" ? new Date(date) : date;
  
  if (isNaN(dateObj.getTime())) return "Invalid date";
  
  return dateObj.toLocaleDateString("en-US", {
    timeZone: timezone,
    weekday: "long",
    year: "numeric",
    month: "long",
    day: "numeric",
  });
}

// Get date parts in the configured timezone (useful for calendar operations)
export function getDatePartsInTimezone(date: Date | string, timezone: string = "UTC"): { year: number; month: number; day: number } {
  const dateObj = typeof date === "string" ? new Date(date) : date;
  
  // Use Intl.DateTimeFormat to get parts in the specified timezone
  const formatter = new Intl.DateTimeFormat("en-US", {
    timeZone: timezone,
    year: "numeric",
    month: "numeric",
    day: "numeric",
  });
  
  const parts = formatter.formatToParts(dateObj);
  const year = parseInt(parts.find(p => p.type === "year")?.value || "0", 10);
  const month = parseInt(parts.find(p => p.type === "month")?.value || "0", 10) - 1; // 0-indexed
  const day = parseInt(parts.find(p => p.type === "day")?.value || "0", 10);
  
  return { year, month, day };
}

// Check if two dates are the same day in the configured timezone
export function isSameDayInTimezone(date1: Date | string, date2: Date | string, timezone: string = "UTC"): boolean {
  const parts1 = getDatePartsInTimezone(date1, timezone);
  const parts2 = getDatePartsInTimezone(date2, timezone);
  
  return parts1.year === parts2.year && parts1.month === parts2.month && parts1.day === parts2.day;
}
