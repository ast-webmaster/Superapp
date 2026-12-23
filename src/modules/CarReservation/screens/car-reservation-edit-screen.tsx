import { useLocalSearchParams } from 'expo-router';
import { useState } from 'react';

import { EmptyState, Screen } from '@/shared/ui';

import { QueryStatus } from '../components/query-status';
import { draftFromDetail } from '../create/draft';
import { useBooking } from '../hooks/use-booking';
import { useReservationOptions } from '../hooks/use-options';
import type { ReservationDetail, ReservationOptions } from '../types';
import { CarReservationForm } from './car-reservation-form';

/** The form for a booking that is still open to change, filled in with what the server holds. */
export function CarReservationEditScreen() {
  const { uuid } = useLocalSearchParams<{ uuid: string }>();
  const detail = useBooking(uuid);
  const options = useReservationOptions();

  if (!detail.data || !options.data) {
    const waiting = !detail.data ? detail : options;
    return (
      <Screen>
        <QueryStatus
          subject="the booking"
          error={waiting.error}
          offline={waiting.fetchStatus === 'paused'}
          onRetry={() => void waiting.refetch()}
        />
      </Screen>
    );
  }
  if (!detail.data.can_edit) {
    return (
      <Screen>
        <EmptyState
          icon="truck"
          title="This booking cannot be changed"
          description="It may have been processed already. Go back to see its status."
        />
      </Screen>
    );
  }
  return <EditForm detail={detail.data} options={options.data} />;
}

function EditForm({ detail, options }: { detail: ReservationDetail; options: ReservationOptions }) {
  // Taken once: a later refetch of the detail must not replace what the user is editing.
  const [initial] = useState(() => draftFromDetail(detail));
  return <CarReservationForm options={options} initial={initial} edit={{ uuid: detail.uuid }} />;
}
