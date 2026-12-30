import { keepPreviousData, useQuery } from '@tanstack/react-query';

import { salesInventoryAnalysisApi as api } from '../api/salesInventoryAnalysisApi';
import { salesInventoryAnalysisKeys as keys } from '../api/salesInventoryAnalysisKeys';
import { useSalesInventoryAnalysisFilter } from '../store/salesInventoryAnalysisFilterStore';
import type { AnalysisSelection, DealerMetric, Tipe } from '../types';

/** The branches and brands the user chose. A new array only when the choice changes. */
export function useAnalysisSelection(): AnalysisSelection {
  const branch = useSalesInventoryAnalysisFilter((state) => state.branch);
  const brand = useSalesInventoryAnalysisFilter((state) => state.brand);
  return { branch, brand };
}

// Each section is its own query: only a mounted section is requested. The figures are read-only
// and the server caches them, so the default 60 s `staleTime` applies. While a new filter or
// period loads, the previous answer stays on screen instead of the skeleton.

export function useInventory() {
  const selection = useAnalysisSelection();
  return useQuery({
    queryKey: keys.inventory(selection),
    queryFn: ({ signal }) => api.inventory(selection, signal),
    placeholderData: keepPreviousData,
  });
}

export function useInactiveDealers() {
  const selection = useAnalysisSelection();
  return useQuery({
    queryKey: keys.inactiveDealers(selection),
    queryFn: ({ signal }) => api.inactiveDealers(selection, signal),
    placeholderData: keepPreviousData,
  });
}

export function useKpiSummary(tipe: Tipe) {
  const selection = useAnalysisSelection();
  return useQuery({
    queryKey: keys.kpiSummary(tipe, selection),
    queryFn: ({ signal }) => api.kpiSummary(tipe, selection, signal),
    placeholderData: keepPreviousData,
  });
}

export function useComposition(tipe: Tipe) {
  const selection = useAnalysisSelection();
  return useQuery({
    queryKey: keys.composition(tipe, selection),
    queryFn: ({ signal }) => api.composition(tipe, selection, signal),
    placeholderData: keepPreviousData,
  });
}

export function useRanking(tipe: Tipe) {
  const selection = useAnalysisSelection();
  return useQuery({
    queryKey: keys.ranking(tipe, selection),
    queryFn: ({ signal }) => api.ranking(tipe, selection, signal),
    placeholderData: keepPreviousData,
  });
}

export function useAchievement() {
  const selection = useAnalysisSelection();
  return useQuery({
    queryKey: keys.achievement(selection),
    queryFn: ({ signal }) => api.achievement(selection, signal),
    placeholderData: keepPreviousData,
  });
}

export function useAchievementPerBranch() {
  const selection = useAnalysisSelection();
  return useQuery({
    queryKey: keys.achievementPerBranch(selection),
    queryFn: ({ signal }) => api.achievementPerBranch(selection, signal),
    placeholderData: keepPreviousData,
  });
}

/** The dealers behind one tile. Requested only while its sheet is open. */
export function useDealerList(metric: DealerMetric, tipe: Tipe, enabled: boolean) {
  const selection = useAnalysisSelection();
  return useQuery({
    queryKey: keys.dealerList(metric, tipe, selection),
    queryFn: ({ signal }) => api.dealerList(metric, tipe, selection, signal),
    enabled,
  });
}

/** The dealers behind one group's achievement. Requested only while its sheet is open. */
export function useGroupDealers(group: string, enabled: boolean) {
  const selection = useAnalysisSelection();
  return useQuery({
    queryKey: keys.groupDealers(group, selection),
    queryFn: ({ signal }) => api.groupDealers(group, selection, signal),
    enabled: enabled && group !== '',
  });
}

/** The branch and brand choices and the status legend. Loaded when the filter sheet opens. */
export function useAnalysisFilters(enabled = true) {
  return useQuery({
    queryKey: keys.filters(),
    queryFn: ({ signal }) => api.filters(signal),
    enabled,
  });
}
