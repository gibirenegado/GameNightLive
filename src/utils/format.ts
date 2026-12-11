export function formatPeso(amount: number): string {
  const safe = Number.isFinite(amount) ? Math.round(amount) : 0;
  const sign = safe < 0 ? '-' : '';
  return `${sign}₱${Math.abs(safe).toLocaleString('en-PH')}`;
}

export function formatPoints(points: number): string {
  const safe = Number.isFinite(points) ? Math.round(points) : 0;
  const sign = safe < 0 ? '-' : '';
  return `${sign}${Math.abs(safe).toLocaleString('en-US')} pts`;
}

export function formatTimeRemaining(ms: number): number {
  if (!Number.isFinite(ms) || ms <= 0) return 0;
  return Math.ceil(ms / 1000);
}

export function createId(prefix = 'id'): string {
  return `${prefix}_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 7)}`;
}
