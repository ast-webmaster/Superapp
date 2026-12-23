import { router } from 'expo-router';
import { View } from 'react-native';

import { ActionBar, Alert, AppText, Button, useConfirm } from '@/shared/ui';

import { useBookingAction } from '../hooks/use-booking-action';
import { carReservationRoutes } from '../navigation/routes';
import type { ReservationDetail } from '../types';
import { statusLabel } from './status';
import { failureOutcome } from './write-outcome';

/** The server's limits for the reason of a cancel or reject (`remarks` is 5 to 1000 characters). */
const REASON_MIN_LENGTH = 5;
const REASON_MAX_LENGTH = 1000;

type ActionItem = { key: string; label: string; onPress: () => void; disabled?: boolean };

/** True when the bar has something to show, so the screen can leave room for it. */
export function hasDetailActions(detail: ReservationDetail) {
  return detail.can_edit || detail.can_cancel || detail.can_process;
}

const chunk = <T,>(items: readonly T[], size: number): T[][] =>
  Array.from({ length: Math.ceil(items.length / size) }, (_, index) =>
    items.slice(index * size, index * size + size),
  );

export interface DetailActionsProps {
  detail: ReservationDetail;
  online: boolean;
}

/**
 * The bar pinned to the bottom of the detail: what the server says this user may do now
 * (`can_edit`, `can_cancel`, `can_process`), and the outcome of the last try. It stays after the
 * buttons go, since a processed booking offers none. Cancel and reject ask for a reason in the
 * confirm dialog.
 */
export function DetailActions({ detail, online }: DetailActionsProps) {
  const action = useBookingAction(detail.uuid);
  const confirm = useConfirm();
  const isGrab = detail.type === 'GRAB_CODE';

  const reason = (label: string) => ({
    label,
    required: true,
    minLength: REASON_MIN_LENGTH,
    maxLength: REASON_MAX_LENGTH,
    requiredMessage: `Enter a reason of at least ${REASON_MIN_LENGTH} characters.`,
  });

  const accept = () =>
    confirm({
      title: 'Accept this booking?',
      message: 'It becomes Confirmed and the vehicle is held for the booker.',
      confirmLabel: 'Accept',
      icon: 'check',
      success: { title: 'Booking confirmed' },
      onConfirm: () => action.mutateAsync({ action: 'accept' }),
    });

  const giveGrabCode = () =>
    confirm({
      title: 'Give Grab Codes?',
      message: `${detail.grab_needed ?? detail.route_count} code(s) are given automatically, one for each stop.`,
      confirmLabel: 'Give codes',
      icon: 'bolt',
      success: { title: 'Grab Codes given' },
      onConfirm: () => action.mutateAsync({ action: 'grab_code' }),
    });

  const cancel = () =>
    confirm({
      title: 'Cancel this booking?',
      message: 'The time is freed for others, and any Grab Code already given goes back to stock.',
      confirmLabel: 'Cancel booking',
      cancelLabel: 'Keep it',
      icon: 'x',
      destructive: true,
      reason: reason('Reason'),
      success: { title: 'Booking canceled' },
      onConfirm: (remarks) => action.mutateAsync({ action: 'cancel', remarks }),
    });

  const reject = () =>
    confirm({
      title: 'Reject this booking?',
      message: 'The booker sees your reason in the log.',
      confirmLabel: 'Reject',
      cancelLabel: 'Keep it',
      icon: 'x',
      destructive: true,
      reason: reason('Reason'),
      success: { title: 'Booking rejected' },
      onConfirm: (remarks) => action.mutateAsync({ action: 'reject', remarks }),
    });

  const outOfStock =
    isGrab && detail.grab_needed !== null && (detail.grab_stock ?? 0) < detail.grab_needed;

  // The first one is the main action; the server's flags decide which exist at all.
  const items: ActionItem[] = [
    detail.can_process && !isGrab
      ? {
          key: 'accept',
          label: 'Accept',
          onPress: accept,
          disabled: detail.accept_conflicts.length > 0,
        }
      : null,
    detail.can_process && isGrab
      ? { key: 'grab', label: 'Give Grab Code', onPress: giveGrabCode, disabled: outOfStock }
      : null,
    detail.can_process
      ? {
          key: 'reschedule',
          label: 'Change schedule',
          onPress: () => router.push(carReservationRoutes.reschedule(detail.uuid) as never),
        }
      : null,
    detail.can_edit
      ? {
          key: 'edit',
          label: 'Edit',
          onPress: () => router.push(carReservationRoutes.edit(detail.uuid) as never),
        }
      : null,
    detail.can_cancel ? { key: 'cancel', label: 'Cancel booking', onPress: cancel } : null,
    detail.can_process ? { key: 'reject', label: 'Reject', onPress: reject } : null,
  ].filter((item): item is ActionItem => item !== null);

  const outcome = action.isSuccess
    ? {
        tone: 'success' as const,
        message: `Done. The booking is now ${statusLabel(action.data.status)}.`,
      }
    : action.error
      ? failureOutcome(action.error)
      : undefined;

  if (items.length === 0 && !outcome) return null;

  const [main, ...rest] = items;
  const busy = !online || action.isPending;

  return (
    <ActionBar>
      {outcome ? (
        <Alert tone={outcome.tone} message={outcome.message} onDismiss={action.reset} />
      ) : null}
      {main ? (
        <Button
          block
          loading={action.isPending}
          disabled={busy || main.disabled}
          onPress={main.onPress}>
          {main.label}
        </Button>
      ) : null}
      {chunk(rest, 2).map((row) => (
        <View key={row[0]?.key} className="flex-row gap-3">
          {row.map((item) => (
            <Button
              key={item.key}
              variant="secondary"
              className="flex-1 px-2"
              disabled={busy || item.disabled}
              onPress={item.onPress}>
              {item.label}
            </Button>
          ))}
        </View>
      ))}
      {!online && items.length > 0 ? (
        <AppText variant="caption" tone="muted">
          Connect to the internet to change this booking.
        </AppText>
      ) : null}
    </ActionBar>
  );
}
