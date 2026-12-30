// Wire types of `v1/sales-inventory-analysis`. Field names follow the server. Statuses stay
// `string`: the backend adds them without warning, and an unknown one shows as it was sent.

export type Month = { key: string; label: string };

export type MohStatusInfo = { key: string; label: string; action: string };

export type AnalysisFilters = {
  branches: string[];
  brands: string[];
  inventory_months: Month[];
  statuses: MohStatusInfo[];
  moh: { run_rate_months: number; need_order_below: number; normal_until: number };
  /** `bulan` or `hari`. */
  dealer_idle_unit: string;
  today: string;
};

/** The branches and brands the user narrowed the analysis to. Empty means everything in scope. */
export type AnalysisSelection = { branch: string[]; brand: string[] };

export type InventoryRow = {
  group: string;
  stock_available: number;
  /** Quantity sold per month, keyed by `Month.key`. */
  sales: Record<string, number>;
  total_sales: number;
  /** Net sales in rupiah per month, keyed like `sales`. */
  revenue: Record<string, number>;
  total_revenue: number;
  /** Stock available valued at the recent average net price. */
  potential_revenue: number;
  /** Stock on order that has not arrived. Not part of `moh` or `status`. */
  incoming: number;
  avg_run_rate: number;
  /** Months on hand: `null` when nothing was sold. */
  moh: number | null;
  status: string;
  status_label: string;
  action: string;
};

/** Stock value of one branch: what the run rate sells within the horizon, and what is left over. */
export type StockHealthBranch = {
  name: string;
  covered_value: number;
  excess_value: number;
  stock_value: number;
  monthly_sales: number;
  /** Days of cover: `null` when the branch sold nothing. */
  days: number | null;
  unpriced_skus: number;
};

/** Share of the SKUs a branch sold that it still has in stock. */
export type StockDiversityBranch = {
  name: string;
  sold_skus: number;
  stocked_skus: number;
  percent: number;
};

export type StockByBranch = {
  branches: string[];
  brands: { group: string; total: number; branches: Record<string, number> }[];
};

export type Inventory = {
  periode: { bulan: Month[]; start: string; end: string; months: number };
  rows: InventoryRow[];
  stock_by_branch: StockByBranch;
  health: { branch: StockHealthBranch[]; horizon_days: number };
  diversity: { branch: StockDiversityBranch[] };
  /** Number of groups per status key. */
  summary: Record<string, number>;
  meta: {
    last_posting_date: string | null;
    last_stock_updated_at: string | null;
    scope: string;
  };
};

export type InactiveDealerItem = {
  group: string;
  batas_label: string;
  cutoff: string;
  last_posting_date: string;
  hari_tanpa_transaksi: number;
  jumlah_transaksi: number;
};

export type InactiveDealer = {
  branch: string;
  customer_code: string;
  customer_name: string;
  customer_group: string | null;
  customer_city: string | null;
  items: InactiveDealerItem[];
  item_count: number;
  max_hari_tanpa_transaksi: number;
};

export type InactiveBranch = {
  branch: string;
  dealer_count: number;
  dealers: InactiveDealer[];
};

export type InactiveDealers = {
  acuan: { tanggal: string; satuan: string };
  groups: { group: string; batas: number; batas_label: string; cutoff: string }[];
  branches: InactiveBranch[];
  summary: { branches: number; dealers: number; items: number };
  meta: { last_posting_date: string | null; scope: string };
};

export type ActivityPeriod = { label: string; start: string; end: string };

/** `monthly`: from the 1st to the reference date. `quarterly`: from the quarter's start. */
export type Tipe = 'monthly' | 'quarterly';

export type DealerGrowth = {
  current: number;
  previous: number;
  change: number;
  /** Percent, `null` when the previous period had no active dealer. */
  growth: number | null;
};

export type ActivityTrendMonth = {
  key: string;
  label: string;
  active_dealers: number;
  sales: number;
  sales_per_dealer: number | null;
};

type Reference = { tanggal: string; periode: string; tipe: Tipe };

/** The summary at the top of the Sales tab. `perubahan` is against `pembanding`, the same point of the period before. */
export type KpiSummary = {
  acuan: Reference;
  pembanding: { tanggal: string; periode: string };
  total_sales: number;
  target: {
    amount: number;
    percentage: number;
    gap_percentage: number | null;
    status: string;
    has_target: boolean;
  };
  total_qty: number;
  sales_orders: number;
  dealers: { active: DealerGrowth; new: number; repeat: number; lost: number };
  trend: ActivityTrendMonth[];
  /** Percent change; for `target` points of percentage. `null` when there is nothing to compare. */
  perubahan: {
    total_sales: number | null;
    target: number | null;
    total_qty: number | null;
    sales_orders: number | null;
  };
  meta: { last_posting_date: string | null; scope: string; trend_months: number };
};

export type CompositionSlice = { name: string; sales: number; percentage: number };

export type Composition = {
  acuan: Reference;
  total: number;
  branches: CompositionSlice[];
  brands: CompositionSlice[];
};

export type RankingRow = { kode: string; nama: string; total: number; percentage: number };

export type Ranking = {
  acuan: Reference;
  total: number;
  sales: RankingRow[];
  customers: RankingRow[];
};

export type DealerMetric = 'active' | 'new' | 'repeat' | 'lost';

export type ListedDealer = {
  customer_code: string;
  customer_name: string | null;
  customer_city: string | null;
  customer_group: string | null;
  transaksi: number;
  sales: number;
};

/** The dealers behind one tile. Sales are of `sales_period`: the one before for `lost`. */
export type DealerList = {
  metric: DealerMetric;
  tipe: Tipe;
  current: ActivityPeriod;
  previous: ActivityPeriod;
  active: DealerGrowth;
  new: number;
  repeat: number;
  lost: number;
  sales_period: string;
  dealers: ListedDealer[];
};

export type AchievementFigures = {
  target: number;
  achievement: number;
  /** `null` when there is no target. */
  achievement_percentage: number | null;
  linearity_percentage: number;
  gap_percentage: number | null;
  status: string;
};

export type AchievementGroup = {
  group_id: string;
  group_name: string;
  target: number;
  achievement: number;
  /** `null` when the group has no target. */
  achievement_percentage: number | null;
  linearity_percentage: number;
  gap_percentage: number | null;
  status: string;
};

export type GroupDealer = {
  customer_code: string;
  customer_name: string;
  customer_city: string | null;
  transaksi: number;
  sales: number;
  /** Share of the group's sales, not of the company's. */
  percentage: number;
};

/** The dealers behind one group's achievement, biggest first. */
export type GroupDealers = {
  group: string;
  acuan: { tanggal: string; periode: string };
  total: number;
  dealer_count: number;
  dealers: GroupDealer[];
  meta: { scope: string };
};

export type Achievement = {
  acuan: { tanggal: string; periode: string };
  linearity_percentage: number;
  groups: AchievementGroup[];
  summary: AchievementFigures;
  meta: { last_posting_date: string | null; scope: string; has_target: boolean };
};

export type AchievementBranch = AchievementFigures & { branch_name: string };

export type AchievementPerBranch = {
  acuan: { tanggal: string; periode: string };
  linearity_percentage: number;
  branches: AchievementBranch[];
  summary: AchievementFigures;
  meta: { last_posting_date: string | null; scope: string; has_target: boolean };
};
