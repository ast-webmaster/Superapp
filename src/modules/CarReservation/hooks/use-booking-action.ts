import { useMutation, useQueryClient } from '@tanstack/react-query';

import { toAppError } from '@/core/errors';

import { carReservationApi } from '../api/carReservationApi';
import { carReservationKeys } from '../api/carReservationKeys';
import type { ReservationActionInput } from '../types';

/**
 * One write to an existing booking (cancel, accept, reschedule, give a Grab Code, reject). Nothing
 * changes on screen until the server answers: the detail then shows the server's copy, never a
 * status guessed locally. Never retried (see query-client); the server also refuses a repeat with
 * 409. This API has no `updated_at`: the server re-checks the status under a lock.
 */
export function useBookingAction(uuid: string) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationKey: [...carReservationKeys.detail(uuid), 'action'],
    mutationFn: (input: ReservationActionInput) => carReservationApi.act(uuid, input),
    onSuccess: (detail) => {
      queryClient.setQueryData(carReservationKeys.detail(uuid), detail);
      // The booking moves between lists and frees or takes slots. Not awaited: the detail is current.
      void queryClient.invalidateQueries({ queryKey: carReservationKeys.lists() });
      void queryClient.invalidateQueries({ queryKey: carReservationKeys.availability() });
    },
    onError: (error) => {
      // A 422 changed nothing. Anything else (409, timeout, lost connection) may mean the booking
      // changed or the write went through: read the server's version again.
      if (toAppError(error).code === 'validation') return;
      void queryClient.invalidateQueries({ queryKey: carReservationKeys.detail(uuid) });
      void queryClient.invalidateQueries({ queryKey: carReservationKeys.lists() });
      void queryClient.invalidateQueries({ queryKey: carReservationKeys.availability() });
    },
  });
}
