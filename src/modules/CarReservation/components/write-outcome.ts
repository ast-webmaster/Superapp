import { toAppError } from '@/core/errors';
import type { AlertTone } from '@/shared/ui';

/**
 * What to tell the user about a write the server refused or never confirmed. A 409 carries the
 * server's own reason (it names the booking in the way, or says the status moved on), so it is
 * shown as sent; a lost connection leaves the outcome unknown, so the user is told to check before
 * trying again.
 */
export function failureOutcome(error: unknown): { tone: AlertTone; message: string } {
  const failure = toAppError(error);
  if (failure.code === 'conflict') return { tone: 'warning', message: failure.message };
  if (failure.code === 'network' || failure.code === 'timeout' || failure.code === 'server') {
    return {
      tone: 'danger',
      message: 'Could not confirm your action. Check the booking status before you try again.',
    };
  }
  if (failure.code === 'forbidden') {
    return { tone: 'danger', message: 'Your account cannot do this.' };
  }
  return { tone: 'danger', message: failure.message };
}
