import { useMutation, useQueryClient } from '@tanstack/react-query';

import { toAppError } from '@/core/errors';

import { carReservationApi } from '../api/carReservationApi';
import { carReservationKeys } from '../api/carReservationKeys';
import type { SaveBody } from '../types';

/**
 * Sends a new booking, or with `editUuid` the whole changed booking. Nothing is shown as saved until
 * the server answers; the detail then holds the server's copy (its number, status and flags). Never
 * retried (see query-client): a lost connection leaves the outcome unknown, so the server's version
 * is read again and the user checks it before sending a second time.
 */
export function useSaveBooking(editUuid?: string) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationKey: [...carReservationKeys.all, editUuid ? 'edit' : 'create', editUuid],
    mutationFn: (body: SaveBody) =>
      editUuid ? carReservationApi.update(editUuid, body) : carReservationApi.create(body),
    onSuccess: (detail) => {
      queryClient.setQueryData(carReservationKeys.detail(detail.uuid), detail);
      // The booking holds (or frees) slots. Not awaited: the detail is already current.
      void queryClient.invalidateQueries({ queryKey: carReservationKeys.lists() });
      void queryClient.invalidateQueries({ queryKey: carReservationKeys.availability() });
    },
    onError: (error) => {
      // A 422 saved nothing. After a conflict, a timeout or a lost connection the booking may have
      // changed or been saved.
      if (toAppError(error).code === 'validation') return;
      void queryClient.invalidateQueries({ queryKey: carReservationKeys.lists() });
      void queryClient.invalidateQueries({ queryKey: carReservationKeys.availability() });
      if (editUuid) {
        void queryClient.invalidateQueries({ queryKey: carReservationKeys.detail(editUuid) });
      }
    },
  });
}
