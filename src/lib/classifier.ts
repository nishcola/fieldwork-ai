export interface Point { id: number; x: number; y: number; label: 'A' | 'B' }
export const datasets: Record<'balanced' | 'skewed', Point[]> = {
  balanced: [
    { id: 1, x: 15, y: 22, label: 'A' }, { id: 2, x: 25, y: 36, label: 'A' },
    { id: 3, x: 32, y: 18, label: 'A' }, { id: 4, x: 38, y: 45, label: 'A' },
    { id: 5, x: 20, y: 60, label: 'A' }, { id: 6, x: 48, y: 58, label: 'A' },
    { id: 7, x: 58, y: 35, label: 'B' }, { id: 8, x: 68, y: 48, label: 'B' },
    { id: 9, x: 76, y: 66, label: 'B' }, { id: 10, x: 83, y: 35, label: 'B' },
    { id: 11, x: 60, y: 78, label: 'B' }, { id: 12, x: 86, y: 85, label: 'B' },
  ],
  skewed: [
    { id: 1, x: 15, y: 22, label: 'A' }, { id: 2, x: 25, y: 36, label: 'A' },
    { id: 3, x: 32, y: 18, label: 'A' }, { id: 4, x: 38, y: 45, label: 'A' },
    { id: 5, x: 20, y: 60, label: 'A' }, { id: 6, x: 48, y: 58, label: 'A' },
    { id: 13, x: 56, y: 48, label: 'A' }, { id: 14, x: 60, y: 60, label: 'A' },
    { id: 15, x: 66, y: 56, label: 'A' }, { id: 9, x: 76, y: 66, label: 'B' },
    { id: 10, x: 83, y: 35, label: 'B' }, { id: 12, x: 86, y: 85, label: 'B' },
  ],
};
export function classify(points: Point[], x: number, y: number, k = 3) {
  if (!Number.isFinite(x) || !Number.isFinite(y) || !Number.isInteger(k) || k < 1 || points.length < k) return null;
  const neighbors = points.map(point => ({ ...point, distance: Math.hypot(point.x - x, point.y - y) }))
    .sort((a, b) => a.distance - b.distance || a.id - b.id).slice(0, k);
  const votesA = neighbors.filter(point => point.label === 'A').length;
  return { label: (votesA >= k - votesA ? 'A' : 'B') as 'A' | 'B', votesA, votesB: k - votesA, neighbors };
}
