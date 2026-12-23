// Route paths this module owns. The matching files live in src/app/(app)/car-reservation/.
export const carReservationRoutes = {
  list: '/car-reservation',
  create: '/car-reservation/new',
  board: '/car-reservation/board',
  detail: (uuid: string) => `/car-reservation/${uuid}`,
  edit: (uuid: string) => `/car-reservation/edit/${uuid}`,
  reschedule: (uuid: string) => `/car-reservation/reschedule/${uuid}`,
} as const;
