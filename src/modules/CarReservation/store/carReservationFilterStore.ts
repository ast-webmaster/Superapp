import { create } from 'zustand';

import { useAuthStore } from '@/core/auth';

import type { ListFilters } from '../types';

export const DEFAULT_FILTERS: ListFilters = {
  view: 'mine',
  history: false,
  grabStatus: 'all',
};

// Client-only UI state for this module. Server data lives in React Query, not here.
type FilterState = {
  filters: ListFilters;
  setFilters: (filters: Partial<ListFilters>) => void;
};

export const useCarReservationFilter = create<FilterState>((set) => ({
  filters: DEFAULT_FILTERS,
  setFilters: (filters) => set((state) => ({ filters: { ...state.filters, ...filters } })),
}));

// The next user who signs in on this device starts from the default, not from this user's choice.
useAuthStore.subscribe((state, previous) => {
  if (previous.status === 'authenticated' && state.status !== 'authenticated') {
    useCarReservationFilter.setState({ filters: DEFAULT_FILTERS });
  }
});
