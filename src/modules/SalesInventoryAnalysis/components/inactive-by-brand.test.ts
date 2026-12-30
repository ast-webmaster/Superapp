import type { InactiveDealer } from '../types';
import { groupByBrand } from './inactive-by-brand';

const item = (group: string, days: number) => ({
  group,
  batas_label: '3 bulan',
  cutoff: '2026-08-21',
  last_posting_date: '2026-06-01',
  hari_tanpa_transaksi: days,
  jumlah_transaksi: 2,
});

const dealer = (branch: string, code: string, items: ReturnType<typeof item>[]): InactiveDealer => ({
  branch,
  customer_code: code,
  customer_name: code,
  customer_group: null,
  customer_city: null,
  items,
  item_count: items.length,
  max_hari_tanpa_transaksi: Math.max(...items.map((entry) => entry.hari_tanpa_transaksi)),
});

describe('groupByBrand', () => {
  const branches = [
    {
      branch: 'JAKARTA',
      dealer_count: 2,
      dealers: [dealer('JAKARTA', 'C1', [item('ASUS', 100), item('LOGITECH', 40)]), dealer('JAKARTA', 'C2', [item('ASUS', 200)])],
    },
    { branch: 'BANDUNG', dealer_count: 1, dealers: [dealer('BANDUNG', 'C3', [item('LOGITECH', 90)])] },
  ];

  it('lists a dealer under every brand it is silent on, with only that brand', () => {
    const [asus, logitech] = groupByBrand(branches);

    expect(asus?.branch).toBe('ASUS');
    expect(asus?.dealer_count).toBe(2);
    expect(asus?.dealers.map((d) => d.customer_code)).toEqual(['C2', 'C1']);
    expect(asus?.dealers[1]?.items).toHaveLength(1);
    expect(asus?.dealers[1]?.max_hari_tanpa_transaksi).toBe(100);
    expect(logitech?.dealers.map((d) => d.customer_code)).toEqual(['C3', 'C1']);
  });

  it('is empty without dealers', () => {
    expect(groupByBrand([])).toEqual([]);
  });
});
