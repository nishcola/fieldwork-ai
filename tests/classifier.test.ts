import { describe, it, expect } from 'vitest';
import { classify, datasets, type Point } from '../src/lib/classifier';
describe('three-nearest-neighbor experiment', () => {
  it('computes distances and counts real neighboring labels', () => {
    const points: Point[] = [{ id: 1, x: 0, y: 0, label: 'A' }, { id: 2, x: 3, y: 4, label: 'B' }, { id: 3, x: 0, y: 2, label: 'B' }, { id: 4, x: 99, y: 99, label: 'A' }];
    const result = classify(points, 0, 0)!;
    expect(result.neighbors.map(point => point.distance)).toEqual([0, 2, 5]);
    expect(result).toMatchObject({ label: 'B', votesA: 1, votesB: 2 });
  });
  it('changes a real prediction with the supplied alternative examples', () => {
    expect(classify(datasets.balanced, 57, 53)?.label).toBe('B');
    expect(classify(datasets.skewed, 57, 53)?.label).toBe('A');
  });
  it('has deterministic ties and rejects invalid or insufficient input', () => {
    const tied: Point[] = [{ id: 2, x: 1, y: 0, label: 'B' }, { id: 1, x: -1, y: 0, label: 'A' }];
    expect(classify(tied, 0, 0, 1)?.label).toBe('A');
    expect(classify([], 0, 0)).toBeNull(); expect(classify(tied, NaN, 0, 1)).toBeNull();
  });
});
