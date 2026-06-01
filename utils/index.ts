import { SERVICE_INTERVALS_KM, SERVICE_INTERVALS_MONTHS } from '@/constants/services';
import { ServiceRecord, ServiceType } from '@/types';

/** Returns a UUID-like unique id */
export function generateId(): string {
  return `${Date.now()}-${Math.random().toString(36).slice(2, 9)}`;
}

/** Format a date ISO string to locale display */
export function formatDate(isoString: string): string {
  return new Date(isoString).toLocaleDateString('es-AR', {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
  });
}

/** Format km number */
export function formatKm(km: number): string {
  return `${km.toLocaleString('es-AR')} km`;
}

/**
 * Given the last service record for a type and current mileage,
 * returns how many km remain until the next service.
 */
export function kmUntilNextService(
  record: ServiceRecord,
  currentMileage: number,
): number | null {
  const interval = SERVICE_INTERVALS_KM[record.type];
  if (!interval) return null;
  const threshold = record.nextServiceMileage ?? record.mileage + interval;
  return threshold - currentMileage;
}

/**
 * Returns a status level based on remaining km.
 * - 'ok': plenty of km left
 * - 'soon': within 20% of the interval
 * - 'overdue': at or past threshold
 */
export function serviceStatus(
  remaining: number | null,
  type: ServiceType,
): 'ok' | 'soon' | 'overdue' | 'unknown' {
  if (remaining === null) return 'unknown';
  if (remaining <= 0) return 'overdue';
  const interval = SERVICE_INTERVALS_KM[type];
  if (!interval) return 'unknown';
  if (remaining <= interval * 0.2) return 'soon';
  return 'ok';
}

/**
 * Returns the most recent service record for each type from a list.
 */
export function latestRecordsByType(
  records: ServiceRecord[],
): Partial<Record<ServiceType, ServiceRecord>> {
  const map: Partial<Record<ServiceType, ServiceRecord>> = {};
  for (const record of records) {
    const existing = map[record.type];
    if (!existing || new Date(record.date) > new Date(existing.date)) {
      map[record.type] = record;
    }
  }
  return map;
}

/**
 * Returns the next service date based on months interval.
 */
export function nextServiceDate(record: ServiceRecord): Date | null {
  const months = SERVICE_INTERVALS_MONTHS[record.type];
  if (!months) return null;
  const base = record.nextServiceDate
    ? new Date(record.nextServiceDate)
    : new Date(record.date);
  base.setMonth(base.getMonth() + months);
  return base;
}

/** Parse DD/MM/AAAA string into a Date. Returns null if invalid. */
export function parseDateInput(str: string): Date | null {
  const parts = str.split('/');
  if (parts.length !== 3) return null;
  const day = parseInt(parts[0], 10);
  const month = parseInt(parts[1], 10) - 1;
  const year = parseInt(parts[2], 10);
  if (isNaN(day) || isNaN(month) || isNaN(year)) return null;
  const d = new Date(year, month, day);
  if (d.getDate() !== day || d.getMonth() !== month || d.getFullYear() !== year) return null;
  return d;
}

/** Format an ISO string as DD/MM/AAAA */
export function formatDateInput(isoString: string): string {
  const d = new Date(isoString);
  const day = String(d.getDate()).padStart(2, '0');
  const month = String(d.getMonth() + 1).padStart(2, '0');
  return `${day}/${month}/${d.getFullYear()}`;
}

/** Add months to an ISO date string, returns new ISO string */
export function addMonthsToIso(isoString: string, months: number): string {
  const d = new Date(isoString);
  d.setMonth(d.getMonth() + months);
  return d.toISOString();
}

/** Add years to an ISO date string, returns new ISO string */
export function addYearsToIso(isoString: string, years: number): string {
  const d = new Date(isoString);
  d.setFullYear(d.getFullYear() + years);
  return d.toISOString();
}

/** Add days to an ISO date string, returns new ISO string */
export function addDaysToIso(isoString: string, days: number): string {
  const d = new Date(isoString);
  d.setDate(d.getDate() + days);
  return d.toISOString();
}

/** Days between now and a future ISO date (negative if past) */
export function daysUntil(isoString: string): number {
  const now = new Date();
  now.setHours(0, 0, 0, 0);
  const target = new Date(isoString);
  target.setHours(0, 0, 0, 0);
  return Math.round((target.getTime() - now.getTime()) / (1000 * 60 * 60 * 24));
}

/** Smart default RTO valid years based on car age */
export function defaultRtoValidYears(carYear: number): 1 | 2 | 5 {
  const age = new Date().getFullYear() - carYear;
  if (age <= 0) return 5;
  if (age <= 10) return 2;
  return 1;
}
