import { fireEvent, render, screen } from '@testing-library/react-native';

import type { Ranking } from '../types';
import { matchRows, RankingSection } from './ranking-section';

const row = (kode: string, nama: string, total: number) => ({ kode, nama, total, percentage: 10 });

const ranking: Ranking = {
  acuan: { tanggal: '2026-11-21', periode: 'Nov 2026', tipe: 'monthly' },
  total: 1000,
  sales: [row('S1', 'BUDI', 500), row('S2', 'SITI', 300)],
  customers: [row('C1', 'PT MAJU', 400)],
};

describe('matchRows', () => {
  it('matches a name or a code, ignoring case and spaces around', () => {
    expect(matchRows(ranking.sales, ' bud ').map((r) => r.kode)).toEqual(['S1']);
    expect(matchRows(ranking.sales, 's2').map((r) => r.kode)).toEqual(['S2']);
    expect(matchRows(ranking.sales, '')).toHaveLength(2);
  });
});

describe('RankingSection', () => {
  it('switches between sales people and customers', async () => {
    await render(<RankingSection data={ranking} />);
    expect(screen.getByText('BUDI')).toBeOnTheScreen();

    await fireEvent.press(screen.getByRole('radio', { name: 'Customer' }));

    expect(screen.getByText('PT MAJU')).toBeOnTheScreen();
    expect(screen.queryByText('BUDI')).not.toBeOnTheScreen();
  });

  it('says so when nothing matches the search', async () => {
    await render(<RankingSection data={ranking} />);

    await fireEvent.changeText(screen.getByPlaceholderText('Search name or code'), 'zzz');

    expect(screen.getByText('No match')).toBeOnTheScreen();
  });
});
