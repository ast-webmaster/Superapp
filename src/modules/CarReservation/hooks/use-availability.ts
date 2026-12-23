import { useQuery } from '@tanstack/react-query';

import { carReservationApi } from '../api/carReservationApi';
import { carReservationKeys } from '../api/carReservationKeys';

// Who holds which time changes under the user's feet, so each of these asks the server again
// whenever a screen opens; the cached answer shows meanwhile.

/** Every vehicle and driver with the bookings that hold a slot on one day. */
export function useBoard(date: string) {
  return useQuery({
    queryKey: carReservationKeys.board(date),
    queryFn: ({ signal }) => carReservationApi.board(date, signal),
    staleTime: 0,
  });
}

/**
 * The slots another booking holds on one vehicle or driver. `exclude` is the booking being edited,
 * so its own time is not shown as taken. Waits until there is a resource and a day.
 */
export function useUsedSlots(
  resource: 'VEHICLE' | 'DRIVER',
  uuid: string | null,
  date: string,
  exclude: string | null,
) {
  return useQuery({
    queryKey: carReservationKeys.usedSlots(resource, uuid ?? '', date, exclude),
    queryFn: ({ signal }) =>
      carReservationApi.usedSlots(resource, uuid ?? '', date, exclude, signal),
    enabled: uuid !== null && date !== '',
    staleTime: 0,
  });
}

/** The slots each active driver holds on one day, to mark a driver who is busy at the chosen time. */
export function useDriverSlots(date: string, exclude: string | null) {
  return useQuery({
    queryKey: carReservationKeys.driverSlots(date, exclude),
    queryFn: ({ signal }) => carReservationApi.driverSlots(date, exclude, signal),
    enabled: date !== '',
    staleTime: 0,
  });
}

/** The confirmed bookings of one day per vehicle and driver: their time is locked. */
export function useConfirmedSchedule(date: string, exclude: string | null) {
  return useQuery({
    queryKey: carReservationKeys.confirmed(date, exclude),
    queryFn: ({ signal }) => carReservationApi.confirmed(date, exclude, signal),
    enabled: date !== '',
    staleTime: 0,
  });
}
