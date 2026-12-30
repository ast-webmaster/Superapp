import type { AnalysisSelection, DealerMetric, Tipe } from '../types';

/** Every React Query key of this module. The first segment is the manifest id. */
export const salesInventoryAnalysisKeys = {
  all: ['sales-inventory-analysis'] as const,
  filters: () => [...salesInventoryAnalysisKeys.all, 'filters'] as const,
  inventory: (selection: AnalysisSelection) =>
    [...salesInventoryAnalysisKeys.all, 'inventory', selection] as const,
  inactiveDealers: (selection: AnalysisSelection) =>
    [...salesInventoryAnalysisKeys.all, 'inactive-dealers', selection] as const,
  kpiSummary: (tipe: Tipe, selection: AnalysisSelection) =>
    [...salesInventoryAnalysisKeys.all, 'kpi-summary', tipe, selection] as const,
  composition: (tipe: Tipe, selection: AnalysisSelection) =>
    [...salesInventoryAnalysisKeys.all, 'composition', tipe, selection] as const,
  ranking: (tipe: Tipe, selection: AnalysisSelection) =>
    [...salesInventoryAnalysisKeys.all, 'ranking', tipe, selection] as const,
  dealerList: (metric: DealerMetric, tipe: Tipe, selection: AnalysisSelection) =>
    [...salesInventoryAnalysisKeys.all, 'dealer-list', metric, tipe, selection] as const,
  achievement: (selection: AnalysisSelection) =>
    [...salesInventoryAnalysisKeys.all, 'achievement', selection] as const,
  achievementPerBranch: (selection: AnalysisSelection) =>
    [...salesInventoryAnalysisKeys.all, 'achievement-per-branch', selection] as const,
  groupDealers: (group: string, selection: AnalysisSelection) =>
    [...salesInventoryAnalysisKeys.all, 'group-dealers', group, selection] as const,
};
