import { useState } from 'react';

import { Screen } from '@/shared/ui';
import { todayIso } from '@/shared/utils/iso-day';

import { QueryStatus } from '../components/query-status';
import { emptyDraft } from '../create/draft';
import { useReservationOptions } from '../hooks/use-options';
import { CarReservationForm } from './car-reservation-form';

/** A new booking. The form needs the vehicles, drivers and time slots before it opens. */
export function CarReservationCreateScreen() {
  const options = useReservationOptions();
  // Taken once, so a refetch never replaces what the user is typing.
  const [initial] = useState(() => emptyDraft(todayIso()));

  if (!options.data) {
    return (
      <Screen>
        <QueryStatus
          subject="the form"
          error={options.error}
          offline={options.fetchStatus === 'paused'}
          onRetry={() => void options.refetch()}
        />
      </Screen>
    );
  }
  return <CarReservationForm options={options.data} initial={initial} />;
}
