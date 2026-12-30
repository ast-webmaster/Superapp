import type { InactiveBranch, InactiveDealer, InactiveDealers } from '../types';

/**
 * The same dealers regrouped by brand group, biggest first. The server answers per branch; a dealer
 * silent on two brands shows under both, each time with only that brand's item. `branch` of the
 * result holds the brand name, so a card draws it the way it draws a branch.
 */
export function groupByBrand(branches: InactiveDealers['branches']): InactiveBranch[] {
  const brands = new Map<string, InactiveDealer[]>();

  for (const branch of branches) {
    for (const dealer of branch.dealers) {
      for (const item of dealer.items) {
        const list = brands.get(item.group) ?? [];
        list.push({
          ...dealer,
          items: [item],
          item_count: 1,
          max_hari_tanpa_transaksi: item.hari_tanpa_transaksi,
        });
        brands.set(item.group, list);
      }
    }
  }

  return [...brands.entries()]
    .map(([brand, dealers]) => ({
      branch: brand,
      dealer_count: dealers.length,
      dealers: dealers.sort((a, b) => b.max_hari_tanpa_transaksi - a.max_hari_tanpa_transaksi),
    }))
    .sort((a, b) => b.dealer_count - a.dealer_count || a.branch.localeCompare(b.branch));
}
