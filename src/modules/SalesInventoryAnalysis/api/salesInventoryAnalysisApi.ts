import { apiClient } from '@/core/api';

import type {
  Achievement,
  AchievementPerBranch,
  AnalysisFilters,
  AnalysisSelection,
  Composition,
  DealerList,
  DealerMetric,
  GroupDealers,
  InactiveDealers,
  Inventory,
  KpiSummary,
  Ranking,
  Tipe,
} from '../types';

const PATH = '/sales-inventory-analysis';

// The server reads each as an array; an empty one is left out, which means "everything in scope".
const selectionQuery = ({ branch, brand }: AnalysisSelection) => ({
  branch: branch.length > 0 ? branch : undefined,
  brand: brand.length > 0 ? brand : undefined,
});

// `periode` and `tanggal` are left to the server: the last full month and today.
export const salesInventoryAnalysisApi = {
  filters: async (signal?: AbortSignal) =>
    (await apiClient.get<AnalysisFilters>(`${PATH}/filters`, { signal })).data,

  inventory: async (selection: AnalysisSelection, signal?: AbortSignal) =>
    (
      await apiClient.get<Inventory>(`${PATH}/inventory`, {
        query: selectionQuery(selection),
        signal,
      })
    ).data,

  inactiveDealers: async (selection: AnalysisSelection, signal?: AbortSignal) =>
    (
      await apiClient.get<InactiveDealers>(`${PATH}/sales/dealer-tanpa-transaksi`, {
        query: selectionQuery(selection),
        signal,
      })
    ).data,

  kpiSummary: async (tipe: Tipe, selection: AnalysisSelection, signal?: AbortSignal) =>
    (
      await apiClient.get<KpiSummary>(`${PATH}/sales/kpi-summary`, {
        query: { tipe, ...selectionQuery(selection) },
        signal,
      })
    ).data,

  composition: async (tipe: Tipe, selection: AnalysisSelection, signal?: AbortSignal) =>
    (
      await apiClient.get<Composition>(`${PATH}/sales/composition`, {
        query: { tipe, ...selectionQuery(selection) },
        signal,
      })
    ).data,

  ranking: async (tipe: Tipe, selection: AnalysisSelection, signal?: AbortSignal) =>
    (
      await apiClient.get<Ranking>(`${PATH}/sales/top`, {
        query: { tipe, ...selectionQuery(selection) },
        signal,
      })
    ).data,

  dealerList: async (
    metric: DealerMetric,
    tipe: Tipe,
    selection: AnalysisSelection,
    signal?: AbortSignal,
  ) =>
    (
      await apiClient.get<DealerList>(`${PATH}/sales/dealer-activity/list`, {
        query: { metric, tipe, ...selectionQuery(selection) },
        signal,
      })
    ).data,

  achievement: async (selection: AnalysisSelection, signal?: AbortSignal) =>
    (
      await apiClient.get<Achievement>(`${PATH}/sales/achievement-vs-target`, {
        query: selectionQuery(selection),
        signal,
      })
    ).data,

  achievementPerBranch: async (selection: AnalysisSelection, signal?: AbortSignal) =>
    (
      await apiClient.get<AchievementPerBranch>(`${PATH}/sales/achievement-per-branch`, {
        query: selectionQuery(selection),
        signal,
      })
    ).data,

  groupDealers: async (group: string, selection: AnalysisSelection, signal?: AbortSignal) =>
    (
      await apiClient.get<GroupDealers>(`${PATH}/sales/group-dealers`, {
        query: { group, ...selectionQuery(selection) },
        signal,
      })
    ).data,
};
