import { fireEvent, render, screen } from '@testing-library/react-native';

import type { InactiveDealers, Inventory } from '../types';
import { InactiveView } from './inactive-view';
import { InventoryView } from './inventory-view';

const month = { key: '2026-10', label: 'Okt 2026' };

const inventory: Inventory = {
  periode: { bulan: [month], start: '2026-10-01', end: '2026-10-31', months: 1 },
  rows: [
    {
      group: 'ASUS NB',
      stock_available: 120,
      sales: { '2026-10': 60 },
      total_sales: 60,
      revenue: { '2026-10': 90000000 },
      total_revenue: 90000000,
      potential_revenue: 18000000,
      incoming: 40,
      avg_run_rate: 60,
      moh: 2,
      status: 'NORMAL',
      status_label: 'Normal',
      action: 'Monitor',
    },
    {
      group: 'LOGITECH',
      stock_available: 0,
      sales: {},
      total_sales: 0,
      revenue: {},
      total_revenue: 0,
      potential_revenue: 0,
      incoming: 0,
      avg_run_rate: 0,
      moh: null,
      status: 'NO_MOVEMENT',
      status_label: 'No Movement',
      action: 'Investigate',
    },
  ],
  stock_by_branch: {
    branches: ['100-Jakarta', '200-Surabaya'],
    brands: [{ group: 'ASUS NB', total: 120, branches: { '100-Jakarta': 90, '200-Surabaya': 30 } }],
  },
  health: {
    branch: [
      {
        name: '100-Jakarta',
        covered_value: 90000000,
        excess_value: 10000000,
        stock_value: 100000000,
        monthly_sales: 30000000,
        days: 100,
        unpriced_skus: 2,
      },
      {
        name: '200-Surabaya',
        covered_value: 0,
        excess_value: 20000000,
        stock_value: 20000000,
        monthly_sales: 0,
        days: null,
        unpriced_skus: 0,
      },
    ],
    horizon_days: 90,
  },
  diversity: { branch: [{ name: '100-Jakarta', sold_skus: 4, stocked_skus: 3, percent: 75 }] },
  summary: { NEED_ORDER: 0, NORMAL: 1, OVERSTOCK: 0, NO_MOVEMENT: 1 },
  meta: { last_posting_date: null, last_stock_updated_at: '2026-11-21 08:45:00', scope: 'All' },
};

describe('InventoryView', () => {
  it('narrows the groups to the chosen status', async () => {
    await render(<InventoryView data={inventory} />);
    expect(screen.getByLabelText(/^ASUS NB, Normal/)).toBeOnTheScreen();
    expect(screen.getByText('LOGITECH')).toBeOnTheScreen();

    await fireEvent.press(screen.getByRole('button', { name: 'No Movement 1' }));

    expect(screen.queryByLabelText(/^ASUS NB, Normal/)).not.toBeOnTheScreen();
    expect(screen.getByText('LOGITECH')).toBeOnTheScreen();
  });

  it('filters the groups from a status card and again to clear it', async () => {
    await render(<InventoryView data={inventory} />);

    await fireEvent.press(screen.getByRole('button', { name: 'No Movement, 1 brand groups' }));
    expect(screen.queryByLabelText(/^ASUS NB, Normal/)).not.toBeOnTheScreen();
    expect(screen.getByText('LOGITECH')).toBeOnTheScreen();

    await fireEvent.press(screen.getByRole('button', { name: 'No Movement, 1 brand groups' }));
    expect(screen.getByLabelText(/^ASUS NB, Normal/)).toBeOnTheScreen();
  });

  it('says when the stock was last updated', async () => {
    await render(<InventoryView data={inventory} />);
    expect(screen.getByText('Stock as of 21 Nov 2026 08:45.')).toBeOnTheScreen();
  });

  it('shows what the stock is worth and what is on its way', async () => {
    await render(<InventoryView data={inventory} />);
    expect(screen.getByText('Rp 18 Jt')).toBeOnTheScreen();
    expect(screen.getByText('Rp 90 Jt')).toBeOnTheScreen();
  });

  it("reads each branch's stock health, variety and units", async () => {
    await render(<InventoryView data={inventory} />);
    expect(
      screen.getByText('Covered Rp 90 Jt · Excess Rp 10 Jt · 100 days of cover'),
    ).toBeOnTheScreen();
    expect(
      screen.getByText('Covered Rp 0 · Excess Rp 20 Jt · No sales to measure cover'),
    ).toBeOnTheScreen();
    expect(
      screen.getByText('2 SKUs have no price and are left out of the value.'),
    ).toBeOnTheScreen();
    expect(screen.getByText('1 of 4 sold SKUs out of stock')).toBeOnTheScreen();
    expect(screen.getByText('1 out (25%)')).toBeOnTheScreen();
    expect(screen.getByLabelText('ASUS NB, 100-Jakarta, 90 units')).toBeOnTheScreen();
  });
});

const dealer = (branch: string, name: string) => ({
  branch,
  customer_code: 'C-1',
  customer_name: name,
  customer_group: null,
  customer_city: null,
  items: [],
  item_count: 0,
  max_hari_tanpa_transaksi: 144,
});

const inactive: InactiveDealers = {
  acuan: { tanggal: '2026-11-21', satuan: 'bulan' },
  groups: [{ group: 'ASUS NB', batas: 3, batas_label: '3 bulan', cutoff: '2026-08-21' }],
  branches: [
    { branch: 'JAKARTA', dealer_count: 1, dealers: [dealer('JAKARTA', 'PT Satu')] },
    { branch: 'BANDUNG', dealer_count: 1, dealers: [dealer('BANDUNG', 'PT Dua')] },
  ],
  summary: { branches: 2, dealers: 2, items: 2 },
  meta: { last_posting_date: null, scope: 'All' },
};

describe('InactiveView', () => {
  it('draws a branch only while it is open', async () => {
    await render(<InactiveView data={inactive} />);
    expect(screen.queryByText('PT Satu')).not.toBeOnTheScreen();

    await fireEvent.press(screen.getByRole('button', { name: 'JAKARTA, 1 dealers' }));

    expect(screen.getByText('PT Satu')).toBeOnTheScreen();
    expect(screen.queryByText('PT Dua')).not.toBeOnTheScreen();
  });

  it('regroups the dealers by brand', async () => {
    const withItems = {
      ...inactive,
      branches: [
        {
          branch: 'JAKARTA',
          dealer_count: 1,
          dealers: [
            {
              ...dealer('JAKARTA', 'PT Satu'),
              items: [
                {
                  group: 'ASUS NB',
                  batas_label: '3 bulan',
                  cutoff: '2026-08-21',
                  last_posting_date: '2026-06-01',
                  hari_tanpa_transaksi: 144,
                  jumlah_transaksi: 2,
                },
              ],
            },
          ],
        },
      ],
    };
    await render(<InactiveView data={withItems} />);

    await fireEvent.press(screen.getByRole('radio', { name: 'By brand' }));

    expect(screen.getByRole('button', { name: 'ASUS NB, 1 dealers' })).toBeOnTheScreen();
  });

  it('explains an empty analysis when no brand group has a limit', async () => {
    await render(<InactiveView data={{ ...inactive, groups: [], branches: [] }} />);
    expect(screen.getByText('No transaction limit set')).toBeOnTheScreen();
  });
});
