import { createContext, useContext, type ReactNode } from "react";
import { useQuery } from "@tanstack/react-query";
import type { SystemSettings } from "@shared/schema";
import {
  formatDate as formatDateUtil,
  formatDateTime as formatDateTimeUtil,
  formatDateShort as formatDateShortUtil,
  formatMonthDay as formatMonthDayUtil,
  formatFullDate as formatFullDateUtil,
  formatTime as formatTimeUtil,
  getDatePartsInTimezone,
  isSameDayInTimezone,
} from "@/lib/date";

interface TimezoneContextValue {
  timezone: string;
  isLoading: boolean;
  formatDate: (date: Date | string | null | undefined) => string;
  formatDateTime: (date: Date | string | null | undefined) => string;
  formatDateShort: (date: Date | string | null | undefined) => string;
  formatMonthDay: (date: Date | string | null | undefined) => string;
  formatFullDate: (date: Date | string | null | undefined) => string;
  formatTime: (date: Date | string | null | undefined) => string;
  getDateParts: (date: Date | string) => { year: number; month: number; day: number };
  isSameDay: (date1: Date | string, date2: Date | string) => boolean;
}

const TimezoneContext = createContext<TimezoneContextValue | null>(null);

export function TimezoneProvider({ children }: { children: ReactNode }) {
  const { data: settings, isLoading } = useQuery<SystemSettings>({
    queryKey: ["/api/settings"],
    staleTime: 5 * 60 * 1000, // Cache for 5 minutes
  });

  const timezone = settings?.timezone || "UTC";

  const value: TimezoneContextValue = {
    timezone,
    isLoading,
    formatDate: (date) => formatDateUtil(date, timezone),
    formatDateTime: (date) => formatDateTimeUtil(date, timezone),
    formatDateShort: (date) => formatDateShortUtil(date, timezone),
    formatMonthDay: (date) => formatMonthDayUtil(date, timezone),
    formatFullDate: (date) => formatFullDateUtil(date, timezone),
    formatTime: (date) => formatTimeUtil(date, timezone),
    getDateParts: (date) => getDatePartsInTimezone(date, timezone),
    isSameDay: (date1, date2) => isSameDayInTimezone(date1, date2, timezone),
  };

  return (
    <TimezoneContext.Provider value={value}>
      {children}
    </TimezoneContext.Provider>
  );
}

export function useTimezone() {
  const context = useContext(TimezoneContext);
  if (!context) {
    throw new Error("useTimezone must be used within a TimezoneProvider");
  }
  return context;
}
