import type { ListFilters } from '../types';

/**
 * Every React Query key of this module. The first segment is the manifest id, so no other module
 * can collide, and `lists()` / `details()` / `availability()` invalidate a whole family.
 */
export const carReservationKeys = {
  all: ['car-reservation'] as const,
  lists: () => [...carReservationKeys.all, 'list'] as const,
  list: (filters: ListFilters, search: string) =>
    [...carReservationKeys.lists(), filters, search] as const,
  details: () => [...carReservationKeys.all, 'detail'] as const,
  detail: (uuid: string) => [...carReservationKeys.details(), uuid] as const,
  /** Vehicles, drivers, time slots and the choices of the form. */
  options: () => [...carReservationKeys.all, 'options'] as const,
  /** Who holds which time on a day: the board, used slots and confirmed schedules. */
  availability: () => [...carReservationKeys.all, 'availability'] as const,
  board: (date: string) => [...carReservationKeys.availability(), 'board', date] as const,
  usedSlots: (resource: 'VEHICLE' | 'DRIVER', uuid: string, date: string, exclude: string | null) =>
    [...carReservationKeys.availability(), 'used', resource, uuid, date, exclude] as const,
  driverSlots: (date: string, exclude: string | null) =>
    [...carReservationKeys.availability(), 'drivers', date, exclude] as const,
  confirmed: (date: string, exclude: string | null) =>
    [...carReservationKeys.availability(), 'confirmed', date, exclude] as const,
};
