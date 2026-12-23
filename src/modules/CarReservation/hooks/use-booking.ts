import { useQuery } from '@tanstack/react-query';

import { carReservationApi } from '../api/carReservationApi';
import { carReservationKeys } from '../api/carReservationKeys';

export function useBooking(uuid: string) {
  return useQuery({
    queryKey: carReservationKeys.detail(uuid),
    queryFn: ({ signal }) => carReservationApi.detail(uuid, signal),
    // The actions offered depend on the current status, so opening the screen always asks the
    // server again. The cached copy shows meanwhile.
    staleTime: 0,
  });
}
