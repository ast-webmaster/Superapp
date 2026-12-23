import { keepPreviousData, useInfiniteQuery } from '@tanstack/react-query';

import { carReservationApi } from '../api/carReservationApi';
import { carReservationKeys } from '../api/carReservationKeys';
import type { ListFilters } from '../types';

export function useBookings(filters: ListFilters, search: string) {
  return useInfiniteQuery({
    queryKey: carReservationKeys.list(filters, search),
    queryFn: ({ pageParam, signal }) => carReservationApi.list(filters, search, pageParam, signal),
    // Keep the rows on screen while a new search loads, instead of flashing the skeleton.
    placeholderData: keepPreviousData,
    initialPageParam: 1,
    getNextPageParam: ({ meta }) =>
      meta.current_page < meta.last_page ? meta.current_page + 1 : undefined,
    // A booking made while the user scrolls shifts rows into the next page. Merging by uuid keeps
    // the first occurrence and avoids a duplicate row.
    select: ({ pages }) => [
      ...new Map(pages.flatMap((page) => page.items).map((item) => [item.uuid, item])).values(),
    ],
  });
}
