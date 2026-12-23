import { useQuery } from '@tanstack/react-query';

import { carReservationApi } from '../api/carReservationApi';
import { carReservationKeys } from '../api/carReservationKeys';

/** Vehicles, drivers, time slots and the form's choices. Not paged. */
export function useReservationOptions() {
  return useQuery({
    queryKey: carReservationKeys.options(),
    queryFn: ({ signal }) => carReservationApi.options(signal),
  });
}
