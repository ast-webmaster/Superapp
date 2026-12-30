import { formatShare, rankSlices } from './slices';

const item = (key: string, value: number) => ({ key, label: key.toUpperCase(), value });

describe('rankSlices', () => {
  it('orders the parts largest first and gives each its share of the whole', () => {
    const slices = rankSlices([item('a', 25), item('b', 75)]);

    expect(slices.map((slice) => slice.key)).toEqual(['b', 'a']);
    expect(slices.map((slice) => slice.percentage)).toEqual([75, 25]);
    expect(slices[0]?.color).toBe('chart-first');
  });

  it('leaves out a part with nothing in it', () => {
    expect(rankSlices([item('a', 10), item('b', 0), item('c', -4)]).map((s) => s.key)).toEqual([
      'a',
    ]);
  });

  it('folds the parts past the named ones into Others', () => {
    const slices = rankSlices([item('a', 40), item('b', 30), item('c', 20), item('d', 5), item('e', 5)], 2);

    expect(slices.map((slice) => slice.label)).toEqual(['A', 'B', 'Others']);
    expect(slices[2]?.percentage).toBe(30);
    expect(slices[2]?.color).toBe('control-off');
  });

  it('keeps the name of a single leftover', () => {
    const slices = rankSlices([item('a', 50), item('b', 30), item('c', 20)], 2);

    expect(slices.map((slice) => slice.label)).toEqual(['A', 'B', 'C']);
  });

  it('is empty when nothing was sold', () => {
    expect(rankSlices([item('a', 0)])).toEqual([]);
  });
});

describe('formatShare', () => {
  it('shows a small part as under one percent and rounds to one decimal', () => {
    expect(formatShare(0.2)).toBe('<1%');
    expect(formatShare(63.64)).toBe('63.6%');
    expect(formatShare(100)).toBe('100%');
    expect(formatShare(0)).toBe('0%');
  });
});
