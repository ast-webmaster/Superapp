import { Button } from '@/shared/ui';

import { formatNumber } from './number';

/** The page size of a long list: drawing hundreds of rows at once would slow the screen. */
export const PAGE = 30;

/** A button under a list that shows only `shown` of `total` rows. Nothing when all are shown. */
export function ShowMore({
  shown,
  total,
  onPress,
}: {
  shown: number;
  total: number;
  onPress: () => void;
}) {
  if (shown >= total) return null;

  return (
    <Button variant="soft" onPress={onPress}>
      {`Show more (${formatNumber(total - shown)} left)`}
    </Button>
  );
}
