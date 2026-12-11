import type { DealOrNoDealSettings, DealOrNoDealVariant } from '../types';

export const STANDARD_DOND_CASE_VALUES: number[] = [
  1, 5, 10, 25, 50, 100, 200, 400, 500, 750, 1000, 2500, 5000,
  10000, 15000, 25000, 50000, 75000, 100000, 150000, 250000, 400000,
  500000, 750000, 1000000, 2000000,
];

export const DEFAULT_DOND_ROUND_QUOTAS: number[] = [6, 5, 4, 3, 2, 1, 1, 1, 1];

export const DOND_VARIANTS: Record<
  DealOrNoDealVariant,
  {
    id: DealOrNoDealVariant;
    name: string;
    shortName: string;
    tagline: string;
    recommendedPlayers: string;
    description: string;
  }
> = {
  original: {
    id: 'original',
    name: 'Original Classic Deal or No Deal',
    shortName: 'Original Solo',
    tagline: 'Pick Your Case · Open Rounds · Beat the Banker',
    recommendedPlayers: '1 Contestant (or Host Showcase)',
    description:
      'Choose 1 of 26 briefcases as your personal case, knock out rival cases across timed rounds, and face ringing Banker offers proportionate to the remaining board.',
  },
  syndicate: {
    id: 'syndicate',
    name: 'The "Syndicate" (Co-Op Team Mode)',
    shortName: 'The Syndicate',
    tagline: 'Group Lucky Case · Rotating Pickers · 15s Secret Deal Vote',
    recommendedPlayers: '4 to 12 Players',
    description:
      'Everyone shares one board and votes on a Lucky Case. Rotating pickers open cases, secret 15-second DEAL/NO DEAL votes decide the pot split, and optional Side-Bets award bonus multipliers.',
  },
  briefcase_battle: {
    id: 'briefcase_battle',
    name: 'Briefcase Battle (Simultaneous Head-to-Head)',
    shortName: 'Briefcase Battle',
    tagline: 'Secret Personal Cases · Private Offers · Cash-Out Reveals',
    recommendedPlayers: '2 to 8 Players',
    description:
      'Every player secretly claims a personal briefcase. Take turns opening unowned board cases, receive private Banker offers, and watch a player’s personal case open publicly the moment they take a Deal!',
  },
};

export function createDefaultDondSettings(
  variant: DealOrNoDealVariant = 'original'
): DealOrNoDealSettings {
  return {
    variant,
    caseValues: [...STANDARD_DOND_CASE_VALUES],
    roundQuotas: [...DEFAULT_DOND_ROUND_QUOTAS],
    voteTimerSec: 15,
    tieBreaker: 'no_deal',
    sideBetEnabled: variant === 'syndicate',
    sideBetMultiplier: 1.5,
  };
}

export function normalizeDondValues(values?: number[]): number[] {
  const clean = Array.isArray(values)
    ? values
        .map((v) => Math.max(1, Math.round(Number(v) || 1)))
        .slice(0, 26)
    : [];
  while (clean.length < 26) {
    clean.push(STANDARD_DOND_CASE_VALUES[clean.length] ?? 1000);
  }
  return [...clean].sort((a, b) => a - b);
}

/**
 * Computes a Banker offer that scales proportionally BOTH to the remaining
 * unopened board amounts AND to the current round index (never outrageously
 * high early on, never insultingly low in late rounds).
 */
export function calculateBankerOffer(
  remainingValues: number[],
  roundIndex: number,
  totalRounds = DEFAULT_DOND_ROUND_QUOTAS.length,
  varianceOffset = 0
): number {
  if (remainingValues.length === 0) return 0;
  const sorted = [...remainingValues].sort((a, b) => a - b);
  if (sorted.length === 1) return sorted[0];

  const sum = sorted.reduce((acc, v) => acc + v, 0);
  const ev = sum / sorted.length;

  // Root-mean-square gently elevates offers when giant jackpots remain, while EV keeps low boards honest
  const rms = Math.sqrt(sorted.reduce((acc, v) => acc + v * v, 0) / sorted.length);
  const blendedAnchor = ev * 0.8 + rms * 0.2;

  const progress = Math.min(1, Math.max(0, roundIndex / Math.max(1, totalRounds - 1)));
  // Smooth curve: ~0.27 in Round 1, ~0.49 in Round 3, ~0.74 in Round 6, ~0.96 at Final 2
  const roundMultiplier = 0.27 + 0.69 * Math.pow(progress, 0.85);

  let raw = blendedAnchor * roundMultiplier * (1 + varianceOffset);

  if (sorted.length === 2) {
    // At Final 2, keep offer tightly centered near fair midpoint of the last 2 cases
    raw = ev * (0.93 + varianceOffset * 0.5);
  }

  const minVal = sorted[0];
  const maxVal = sorted[sorted.length - 1];
  const clamped = Math.max(minVal, Math.min(maxVal * 0.94, raw));

  if (clamped >= 100000) return Math.round(clamped / 1000) * 1000;
  if (clamped >= 10000) return Math.round(clamped / 500) * 500;
  if (clamped >= 1000) return Math.round(clamped / 100) * 100;
  if (clamped >= 100) return Math.round(clamped / 10) * 10;
  return Math.max(1, Math.round(clamped));
}

/**
 * Classifies how the studio should react to an opened briefcase amount
 * relative to the remaining unopened amounts at the moment it was opened.
 */
export function classifyOpenedCaseReaction(
  openedValue: number,
  remainingBeforeOpen: number[]
): 'good' | 'bad' | 'neutral' {
  const sorted = [...remainingBeforeOpen].sort((a, b) => a - b);
  const count = sorted.length;
  if (count <= 1) return 'neutral';

  const idx = sorted.indexOf(openedValue);
  const rank = idx === -1 ? Math.floor(count / 2) : idx;
  const percentile = rank / (count - 1);

  // Highest remaining amounts trigger a sad/devastating sound
  if (rank >= count - Math.min(3, Math.ceil(count * 0.3)) || percentile >= 0.66) {
    return 'bad';
  }
  // Lowest remaining amounts trigger a celebration/positive sound
  if (rank <= Math.min(2, Math.floor(count * 0.35)) || percentile <= 0.42) {
    return 'good';
  }
  return 'neutral';
}
