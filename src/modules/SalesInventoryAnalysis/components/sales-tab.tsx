import { useState } from 'react';
import { View } from 'react-native';

import { AppText, Badge, SegmentedControl } from '@/shared/ui';
import { formatDate } from '@/shared/utils/format';

import {
  useAchievement,
  useAchievementPerBranch,
  useComposition,
  useInactiveDealers,
  useKpiSummary,
  useRanking,
} from '../hooks/use-analysis';
import type { KpiSummary, Tipe } from '../types';
import { AnalysisScroll } from './analysis-scroll';
import { CompositionSection } from './composition-section';
import { InactiveView } from './inactive-view';
import { KpiCards } from './kpi-cards';
import { QuerySection } from './query-section';
import { RankingSection } from './ranking-section';
import { SectionTitle } from './section-title';
import { BranchTargetView, TargetView } from './target-view';
import { TrendCard } from './trend-card';

const TARGET_VIEWS = [
  { value: 'group', label: 'By group' },
  { value: 'branch', label: 'By branch' },
] as const;

/** Which filter the figures follow, and how fresh they are. */
function ScopeLine({ data }: { data: KpiSummary }) {
  const { acuan, meta } = data;

  return (
    <View className="flex-row flex-wrap items-center gap-2">
      <Badge size="sm" tone="info" icon="sliders" label={meta.scope} />
      <AppText variant="caption" tone="muted">
        {`Period ${acuan.periode}${meta.last_posting_date ? ` · data up to ${formatDate(meta.last_posting_date)}` : ''}`}
      </AppText>
    </View>
  );
}

function SummaryBlock({ tipe }: { tipe: Tipe }) {
  return (
    <QuerySection query={useKpiSummary(tipe)} subject="sales summary">
      {(data) => (
        <>
          <ScopeLine data={data} />
          <KpiCards data={data} tipe={tipe} />
          <TrendCard data={data} />
        </>
      )}
    </QuerySection>
  );
}

function GroupAchievement() {
  return (
    <QuerySection query={useAchievement()} subject="achievement">
      {(data) => <TargetView data={data} />}
    </QuerySection>
  );
}

function BranchAchievement() {
  return (
    <QuerySection query={useAchievementPerBranch()} subject="achievement by branch">
      {(data) => <BranchTargetView data={data} />}
    </QuerySection>
  );
}

function AchievementBlock() {
  const [view, setView] = useState<'group' | 'branch'>('group');

  return (
    <>
      <SectionTitle title="Achievement against target" />
      <SegmentedControl
        fullWidth
        label="Achievement by"
        options={TARGET_VIEWS}
        value={view}
        onChange={(value) => setView(value as 'group' | 'branch')}
      />
      {view === 'group' ? <GroupAchievement /> : <BranchAchievement />}
    </>
  );
}

/** Sales for the period: the summary, dealers and trend, rankings, split by branch and brand, silent dealers and target. */
export function SalesTab({ tipe }: { tipe: Tipe }) {
  return (
    <AnalysisScroll>
      <SummaryBlock tipe={tipe} />
      <QuerySection query={useRanking(tipe)} subject="ranking">
        {(data) => <RankingSection data={data} />}
      </QuerySection>
      <QuerySection query={useComposition(tipe)} subject="sales by branch and brand">
        {(data) => <CompositionSection data={data} />}
      </QuerySection>
      <SectionTitle title="Dealers without transactions" />
      <QuerySection query={useInactiveDealers()} subject="inactive dealers">
        {(data) => <InactiveView data={data} />}
      </QuerySection>
      <AchievementBlock />
    </AnalysisScroll>
  );
}
