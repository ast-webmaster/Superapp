import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { act, renderHook, waitFor } from '@testing-library/react-native';
import type { ReactNode } from 'react';

import { AppError } from '@/core/errors';

import { carReservationApi } from '../api/carReservationApi';
import { carReservationKeys } from '../api/carReservationKeys';
import type { ReservationDetail } from '../types';
import { useBookingAction } from './use-booking-action';
import { useSaveBooking } from './use-save-booking';

jest.mock('../api/carReservationApi', () => ({
  carReservationApi: { act: jest.fn(), create: jest.fn(), update: jest.fn() },
}));

const api = carReservationApi as unknown as Record<'act' | 'create' | 'update', jest.Mock>;
const UUID = 'booking-1';

async function setup<T>(useHook: () => T) {
  const queryClient = new QueryClient({ defaultOptions: { mutations: { retry: false } } });
  const invalidate = jest.spyOn(queryClient, 'invalidateQueries');
  queryClient.setQueryData(carReservationKeys.detail(UUID), { status: 'AWAITING PROCESS' });
  const wrapper = ({ children }: { children: ReactNode }) => (
    <QueryClientProvider client={queryClient}>{children}</QueryClientProvider>
  );
  const { result } = await renderHook(useHook, { wrapper });
  const invalidated = () => invalidate.mock.calls.map(([filters]) => filters?.queryKey);
  return { queryClient, result, invalidated };
}

beforeEach(() => Object.values(api).forEach((mock) => mock.mockReset()));

describe('useBookingAction', () => {
  const reject = { action: 'reject' as const, remarks: 'Kendaraan sedang servis.' };

  it('shows the server copy after success and refreshes the lists and the availability', async () => {
    const server = { uuid: UUID, status: 'REJECTED' } as unknown as ReservationDetail;
    api.act.mockResolvedValueOnce(server);
    const { queryClient, result, invalidated } = await setup(() => useBookingAction(UUID));

    await act(() => result.current.mutateAsync(reject));

    expect(api.act).toHaveBeenCalledWith(UUID, reject);
    expect(queryClient.getQueryData(carReservationKeys.detail(UUID))).toEqual(server);
    expect(invalidated()).toEqual([carReservationKeys.lists(), carReservationKeys.availability()]);
  });

  it('keeps the cached status and reloads detail, lists and availability on a conflict', async () => {
    api.act.mockRejectedValueOnce(new AppError('Booking sudah dikonfirmasi.', 'conflict', 409));
    const { queryClient, result, invalidated } = await setup(() => useBookingAction(UUID));

    await act(async () => result.current.mutate({ action: 'accept' }));
    await waitFor(() => expect(result.current.isError).toBe(true));

    expect(queryClient.getQueryData(carReservationKeys.detail(UUID))).toEqual({
      status: 'AWAITING PROCESS',
    });
    expect(invalidated()).toEqual([
      carReservationKeys.detail(UUID),
      carReservationKeys.lists(),
      carReservationKeys.availability(),
    ]);
    expect(api.act).toHaveBeenCalledTimes(1);
  });

  it('reloads nothing after a validation error, which changed nothing', async () => {
    api.act.mockRejectedValueOnce(new AppError('Validasi gagal', 'validation', 422));
    const { result, invalidated } = await setup(() => useBookingAction(UUID));

    await act(async () => result.current.mutate(reject));
    await waitFor(() => expect(result.current.isError).toBe(true));

    expect(invalidated()).toEqual([]);
  });

  it('reads the booking again after a lost connection, since the action may have gone through', async () => {
    api.act.mockRejectedValueOnce(new AppError('offline', 'network'));
    const { result, invalidated } = await setup(() => useBookingAction(UUID));

    await act(async () => result.current.mutate({ action: 'grab_code' }));
    await waitFor(() => expect(result.current.isError).toBe(true));

    expect(invalidated()).toEqual([
      carReservationKeys.detail(UUID),
      carReservationKeys.lists(),
      carReservationKeys.availability(),
    ]);
  });
});

describe('useSaveBooking', () => {
  const body = { type: 'VEHICLE' } as never;

  it('creates a booking, caches the server copy under its uuid and refreshes lists and availability', async () => {
    const created = { uuid: 'new-1', status: 'AWAITING PROCESS' } as unknown as ReservationDetail;
    api.create.mockResolvedValueOnce(created);
    const { queryClient, result, invalidated } = await setup(() => useSaveBooking());

    await act(() => result.current.mutateAsync(body));

    expect(api.create).toHaveBeenCalledWith(body);
    expect(queryClient.getQueryData(carReservationKeys.detail('new-1'))).toEqual(created);
    expect(invalidated()).toEqual([carReservationKeys.lists(), carReservationKeys.availability()]);
  });

  it('changes an existing booking with a whole new body', async () => {
    api.update.mockResolvedValueOnce({ uuid: UUID, status: 'AWAITING PROCESS' });
    const { result } = await setup(() => useSaveBooking(UUID));

    await act(() => result.current.mutateAsync(body));

    expect(api.update).toHaveBeenCalledWith(UUID, body);
    expect(api.create).not.toHaveBeenCalled();
  });

  it('reloads nothing after a validation error, which saved nothing', async () => {
    api.create.mockRejectedValueOnce(new AppError('Validasi gagal', 'validation', 422));
    const { result, invalidated } = await setup(() => useSaveBooking());

    await act(async () => result.current.mutate(body));
    await waitFor(() => expect(result.current.isError).toBe(true));

    expect(invalidated()).toEqual([]);
  });

  it('reads the booking again after a conflict on a change', async () => {
    api.update.mockRejectedValueOnce(new AppError('processed', 'conflict', 409));
    const { result, invalidated } = await setup(() => useSaveBooking(UUID));

    await act(async () => result.current.mutate(body));
    await waitFor(() => expect(result.current.isError).toBe(true));

    expect(invalidated()).toEqual([
      carReservationKeys.lists(),
      carReservationKeys.availability(),
      carReservationKeys.detail(UUID),
    ]);
  });
});
