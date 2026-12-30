import type { ActivityTrendMonth } from '../types';
import { salesGrowth } from './trend-card';

const month = (sales: number): ActivityTrendMonth => ({
  key: String(sales),
  label: 'x',
  active_dealers: 1,
  sales,
  sales_per_dealer: null,
});

describe('salesGrowth', () => {
  const trend = [month(0), month(100), month(150), month(120)];

  it('is the percent change against the period before', () => {
    expect(salesGrowth(trend, 2)).toBe(50);
    expect(salesGrowth(trend, 3)).toBe(-20);
  });

  it('has nothing to compare for the first period or after zero sales', () => {
    expect(salesGrowth(trend, 0)).toBeNull();
    expect(salesGrowth(trend, 1)).toBeNull();
  });
});
