import { clsx } from 'clsx';
import { useState } from 'react';
import { Pressable, View } from 'react-native';

import { Alert, AppText, Badge, EmptyState, focusRing, Icon } from '@/shared/ui';
import { formatCompactMoney, formatDate, formatMoney, formatMonth } from '@/shared/utils/format';

import type { Achievement, AchievementFigures, AchievementPerBranch } from '../types';
import { GroupDealersSheet } from './group-dealers-sheet';
import { formatPercent, formatSignedPercent } from './number';
import { SectionTitle, Stat } from './section-title';
import { ShareBar } from './share-bar';
import { achievementBadge } from './status';

function FiguresBlock({ figures }: { figures: AchievementFigures }) {
  return (
    <>
      <View className="flex-row gap-3">
        <Stat label="Achievement" value={formatCompactMoney(figures.achievement)} />
        <Stat label="Target" value={formatCompactMoney(figures.target)} />
      </View>
      <ShareBar
        percentage={figures.achievement_percentage ?? 0}
        marker={figures.target > 0 ? figures.linearity_percentage : undefined}
      />
      <View className="flex-row gap-3">
        <Stat label="Of target" value={formatPercent(figures.achievement_percentage)} />
        <Stat label="Linearity" value={formatPercent(figures.linearity_percentage)} />
        <Stat label="Gap" value={formatSignedPercent(figures.gap_percentage)} />
      </View>
    </>
  );
}

function TargetCard({
  name,
  figures,
  onPress,
}: {
  name: string;
  figures: AchievementFigures;
  /** Opens the dealers behind it. Without it the card is only read. */
  onPress?: () => void;
}) {
  const badge = achievementBadge(figures.status);
  const content = (
    <>
      <View className="flex-row items-start justify-between gap-3">
        <AppText variant="caption-strong" numberOfLines={2} className="min-w-0 shrink">
          {name}
        </AppText>
        <Badge size="sm" {...badge} />
      </View>
      <FiguresBlock figures={figures} />
      {onPress ? (
        <View className="flex-row items-center justify-between gap-2">
          <AppText variant="caption" tone="muted">
            Dealers behind this group
          </AppText>
          <Icon name="chevron-right" size={16} />
        </View>
      ) : null}
    </>
  );

  if (!onPress) {
    return (
      <View
        accessible
        aria-label={`${name}, ${badge.label}, ${formatMoney(figures.achievement)} of ${formatMoney(figures.target)}`}
        className="gap-3 rounded-xl bg-surface p-4 shadow-card">
        {content}
      </View>
    );
  }
  return (
    <Pressable
      role="button"
      aria-label={`${name}, ${badge.label}, ${formatMoney(figures.achievement)} of ${formatMoney(figures.target)}. Show dealers`}
      onPress={onPress}
      className={clsx(
        'gap-3 rounded-xl bg-surface p-4 shadow-card active:bg-surface-gray',
        focusRing,
      )}>
      {content}
    </Pressable>
  );
}

/** Sales this month against target, with where the month's linearity says it should be. */
export function TargetView({ data }: { data: Achievement }) {
  const { summary, groups, acuan, meta } = data;
  // The group stays after the sheet closes, so its content does not blank out mid-animation.
  const [dealers, setDealers] = useState({ group: '', visible: false });

  return (
    <>
      <GroupDealersSheet
        group={dealers.group}
        visible={dealers.visible}
        onClose={() => setDealers((current) => ({ ...current, visible: false }))}
      />
      <View className="gap-3 rounded-xl shadow-card bg-surface p-4">
        <View className="flex-row items-start justify-between gap-3">
          <View className="min-w-0 shrink gap-1">
            <AppText variant="module-title" role="heading">
              {formatMonth(acuan.periode)}
            </AppText>
            <AppText variant="caption" tone="muted">
              {`Sales up to ${formatDate(acuan.tanggal)}. The tick marks where the month should be.`}
            </AppText>
          </View>
          <Badge size="sm" {...achievementBadge(summary.status)} />
        </View>
        <FiguresBlock figures={summary} />
      </View>
      {!meta.has_target ? (
        <Alert
          tone="info"
          message={`No target has been uploaded for ${formatMonth(acuan.periode)} yet.`}
        />
      ) : null}
      <SectionTitle title="Groups" />
      {groups.map((group) => (
        <TargetCard
          key={group.group_id}
          name={group.group_name}
          figures={group}
          onPress={() => setDealers({ group: group.group_name, visible: true })}
        />
      ))}
      {groups.length === 0 ? (
        <EmptyState
          icon="chart"
          title="No groups yet"
          description={`Nothing has been recorded for ${formatMonth(acuan.periode)}.`}
        />
      ) : null}
    </>
  );
}

/** Sales this month against target, one card per branch. */
export function BranchTargetView({ data }: { data: AchievementPerBranch }) {
  const { summary, branches, acuan, meta } = data;

  return (
    <>
      <View className="gap-3 rounded-xl bg-surface p-4 shadow-card">
        <View className="flex-row items-start justify-between gap-3">
          <View className="min-w-0 shrink gap-1">
            <AppText variant="module-title" role="heading">
              {formatMonth(acuan.periode)}
            </AppText>
            <AppText variant="caption" tone="muted">
              {`Sales up to ${formatDate(acuan.tanggal)}, all brands. The tick marks where the month should be.`}
            </AppText>
          </View>
          <Badge size="sm" {...achievementBadge(summary.status)} />
        </View>
        <FiguresBlock figures={summary} />
      </View>
      {!meta.has_target ? (
        <Alert
          tone="info"
          message={`No target has been uploaded for ${formatMonth(acuan.periode)} yet.`}
        />
      ) : null}
      <SectionTitle title="Branches" />
      {branches.map((branch) => (
        <TargetCard key={branch.branch_name} name={branch.branch_name} figures={branch} />
      ))}
      {branches.length === 0 ? (
        <EmptyState
          icon="chart"
          title="No branches yet"
          description={`Nothing has been recorded for ${formatMonth(acuan.periode)}.`}
        />
      ) : null}
    </>
  );
}
