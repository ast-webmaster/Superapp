import { apiClient } from '@/core/api';

import type {
  Board,
  ConfirmedSchedule,
  ListFilters,
  PageMeta,
  ReservationActionInput,
  ReservationDetail,
  ReservationOptions,
  ReservationSummary,
  SaveBody,
} from '../types';

const PAGE_SIZE = 10;
const BASE = '/car-reservation';

/** Which list a view reads, and which of the search and history parameters it understands. */
export const VIEWS = {
  mine: { path: 'my-bookings', search: true, history: true },
  all: { path: 'bookings', search: true, history: true },
  grab: { path: 'grab-bookings', search: false, history: false },
  awaiting: { path: 'awaiting', search: false, history: false },
} as const;

export const carReservationApi = {
  options: async (signal?: AbortSignal) =>
    (await apiClient.get<ReservationOptions>(`${BASE}/options`, { signal })).data,

  /**
   * One page of a list. `awaiting` is not paged (at most 60 rows, `meta.total` is the whole queue),
   * so it answers as a single page.
   */
  list: async (filters: ListFilters, search: string, page: number, signal?: AbortSignal) => {
    const view = VIEWS[filters.view];
    const response = await apiClient.get<ReservationSummary[], Partial<PageMeta>>(
      `${BASE}/${view.path}`,
      {
        query: {
          all: view.history && filters.history ? 1 : undefined,
          search: view.search && search ? search : undefined,
          status:
            filters.view === 'grab' && filters.grabStatus !== 'all'
              ? filters.grabStatus
              : undefined,
          page: filters.view === 'awaiting' ? undefined : page,
        },
        signal,
      },
    );
    const meta: PageMeta = {
      current_page: response.meta?.current_page ?? 1,
      last_page: response.meta?.last_page ?? 1,
      per_page: response.meta?.per_page ?? PAGE_SIZE,
      total: response.meta?.total ?? response.data.length,
    };
    return { items: response.data, meta };
  },

  detail: async (uuid: string, signal?: AbortSignal) =>
    (await apiClient.get<ReservationDetail>(`${BASE}/${uuid}`, { signal })).data,

  /** 201 with the new booking. 422: a field is wrong, and nothing was saved. */
  create: async (body: SaveBody) => (await apiClient.post<ReservationDetail>(BASE, body)).data,

  /** Replaces the whole booking. 409: it is no longer open to change. */
  update: async (uuid: string, body: SaveBody) =>
    (await apiClient.put<ReservationDetail>(`${BASE}/${uuid}`, body)).data,

  /** Resolves with the booking as the server now has it. */
  act: async (uuid: string, input: ReservationActionInput) => {
    const path = {
      accept: 'accept',
      grab_code: 'grab-code',
      cancel: 'cancel',
      reject: 'reject',
      reschedule: 'reschedule',
    }[input.action];
    const body =
      input.action === 'cancel' || input.action === 'reject'
        ? { remarks: input.remarks }
        : input.action === 'reschedule'
          ? input.body
          : undefined;
    return (await apiClient.post<ReservationDetail>(`${BASE}/${uuid}/${path}`, body)).data;
  },

  /** Every vehicle and driver with the bookings that hold a slot on `date`. */
  board: async (date: string, signal?: AbortSignal) =>
    (await apiClient.get<Board>(`${BASE}/board`, { query: { date }, signal })).data,

  /** Slots another booking holds on one vehicle or driver. `exclude` is the booking being edited. */
  usedSlots: async (
    resource: 'VEHICLE' | 'DRIVER',
    uuid: string,
    date: string,
    exclude: string | null,
    signal?: AbortSignal,
  ) =>
    (
      await apiClient.get<string[]>(`${BASE}/check-time`, {
        query: {
          resource_type: resource,
          resource_uuid: uuid,
          date,
          exclude: exclude ?? undefined,
        },
        signal,
      })
    ).data,

  /** `uuid` of each active driver -> the slots that driver holds on `date`. */
  driverSlots: async (date: string, exclude: string | null, signal?: AbortSignal) =>
    (
      await apiClient.get<Record<string, string[]>>(`${BASE}/driver-availability`, {
        query: { date, exclude: exclude ?? undefined },
        signal,
      })
    ).data,

  confirmed: async (date: string, exclude: string | null, signal?: AbortSignal) =>
    (
      await apiClient.get<ConfirmedSchedule>(`${BASE}/confirmed-schedule`, {
        query: { date, exclude: exclude ?? undefined },
        signal,
      })
    ).data,
};
