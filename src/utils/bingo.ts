import type { BingoPattern, BingoVariant } from '../types.ts';

export interface BingoPatternMeta {
  id: BingoPattern;
  label: string;
  shortLabel: string;
  description: string;
  previewCells5: number[]; // indices highlighted on a 5x5 mini diagram
  previewCells3: number[]; // indices highlighted on a 3x3 mini diagram
}

export const BINGO_PATTERNS: BingoPatternMeta[] = [
  {
    id: 'any_line',
    label: 'Single Line (Row, Column, or Diagonal)',
    shortLabel: 'Single Line',
    description: 'Complete any straight horizontal row, vertical column, or diagonal line.',
    previewCells5: [10, 11, 12, 13, 14],
    previewCells3: [3, 4, 5],
  },
  {
    id: 'two_lines',
    label: 'Double Line (Any 2 Lines)',
    shortLabel: 'Double Line',
    description: 'Complete any two distinct rows, columns, or diagonals on your card.',
    previewCells5: [5, 6, 7, 8, 9, 15, 16, 17, 18, 19],
    previewCells3: [0, 1, 2, 6, 7, 8],
  },
  {
    id: 'four_corners',
    label: 'Four Corners',
    shortLabel: '4 Corners',
    description: 'Match all four outer corner squares of your card.',
    previewCells5: [0, 4, 20, 24],
    previewCells3: [0, 2, 6, 8],
  },
  {
    id: 'x_pattern',
    label: 'Letter X',
    shortLabel: 'Letter X',
    description: 'Fill both main diagonals forming a giant X across the board.',
    previewCells5: [0, 6, 12, 18, 24, 4, 8, 16, 20],
    previewCells3: [0, 4, 8, 2, 6],
  },
  {
    id: 'plus_pattern',
    label: 'Plus / Cross (+)',
    shortLabel: 'Plus (+)',
    description: 'Fill the entire middle row and middle column.',
    previewCells5: [2, 7, 10, 11, 12, 13, 14, 17, 22],
    previewCells3: [1, 3, 4, 5, 7],
  },
  {
    id: 'outer_frame',
    label: 'Picture Frame (Outer Edge)',
    shortLabel: 'Outer Frame',
    description: 'Match every square along the outer perimeter of the card.',
    previewCells5: [0, 1, 2, 3, 4, 5, 9, 10, 14, 15, 19, 20, 21, 22, 23, 24],
    previewCells3: [0, 1, 2, 3, 5, 6, 7, 8],
  },
  {
    id: 'letter_t',
    label: 'Letter T',
    shortLabel: 'Letter T',
    description: 'Fill the top row and the center vertical column.',
    previewCells5: [0, 1, 2, 3, 4, 7, 12, 17, 22],
    previewCells3: [0, 1, 2, 4, 7],
  },
  {
    id: 'letter_l',
    label: 'Letter L',
    shortLabel: 'Letter L',
    description: 'Fill the left column and the bottom row.',
    previewCells5: [0, 5, 10, 15, 20, 21, 22, 23, 24],
    previewCells3: [0, 3, 6, 7, 8],
  },
  {
    id: 'blackout',
    label: 'Blackout (Full Card)',
    shortLabel: 'Blackout',
    description: 'Fill every single number square on the entire Bingo card!',
    previewCells5: Array.from({ length: 25 }, (_, i) => i),
    previewCells3: Array.from({ length: 9 }, (_, i) => i),
  },
];

export interface BingoVariantMeta {
  id: BingoVariant;
  name: string;
  tagline: string;
  gridSize: 3 | 5;
  maxNumber: 30 | 75 | 90;
  headers: string[];
  codePrefix: string;
}

export const BINGO_VARIANTS: Record<BingoVariant, BingoVariantMeta> = {
  standard: {
    id: 'standard',
    name: 'Standard Bingo',
    tagline: 'Classic 5×5 B-I-N-G-O · 75 Balls · Center FREE',
    gridSize: 5,
    maxNumber: 75,
    headers: ['B', 'I', 'N', 'G', 'O'],
    codePrefix: 'B75',
  },
  speed_30: {
    id: 'speed_30',
    name: 'Speed 30 Sprint Bingo',
    tagline: 'Rapid 3×3 Grid · 30 Balls · Fast Party Rounds',
    gridSize: 3,
    maxNumber: 30,
    headers: ['B', 'I', 'N'],
    codePrefix: 'B30',
  },
  lucky_90: {
    id: 'lucky_90',
    name: 'Lucky 90 Grand Hall Bingo',
    tagline: 'Expanded 5×5 Grid · 90 Balls · Championship Pool',
    gridSize: 5,
    maxNumber: 90,
    headers: ['B', 'I', 'N', 'G', 'O'],
    codePrefix: 'B90',
  },
  golden_jackpot: {
    id: 'golden_jackpot',
    name: 'Golden Ball Jackpot Bingo',
    tagline: '75-Ball Grid with 2× Prize Golden Bonus Balls',
    gridSize: 5,
    maxNumber: 75,
    headers: ['B', 'I', 'N', 'G', 'O'],
    codePrefix: 'BGJ',
  },
};

export function getBingoPatternMeta(pattern: BingoPattern): BingoPatternMeta {
  return BINGO_PATTERNS.find((p) => p.id === pattern) || BINGO_PATTERNS[0];
}

export function getBallColumnIndex(num: number, variant: BingoVariant): number {
  const meta = BINGO_VARIANTS[variant];
  const colSpan = meta.maxNumber / meta.gridSize;
  return Math.min(meta.gridSize - 1, Math.max(0, Math.floor((num - 1) / colSpan)));
}

export function getBallLabel(num: number, variant: BingoVariant): string {
  const meta = BINGO_VARIANTS[variant];
  const colIdx = getBallColumnIndex(num, variant);
  return `${meta.headers[colIdx]}-${num}`;
}

function fnv1aHash(str: string): number {
  let h = 2166136261;
  for (let i = 0; i < str.length; i++) {
    h ^= str.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}

function mulberry32(seed: number): () => number {
  let a = seed >>> 0;
  return () => {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function normalizeCardCode(rawCode: string, variant: BingoVariant): string {
  const cleaned = rawCode
    .trim()
    .toUpperCase()
    .replace(/[^A-Z0-9-]/g, '');
  if (!cleaned) return generateRandomBingoCode(variant);
  return cleaned;
}

export function generateRandomBingoCode(variant: BingoVariant): string {
  const meta = BINGO_VARIANTS[variant];
  const alphabet = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  let suffix = '';
  for (let i = 0; i < 6; i++) {
    suffix += alphabet[Math.floor(Math.random() * alphabet.length)];
  }
  return `${meta.codePrefix}-${suffix}`;
}

export function generateBingoCardFromCode(
  rawCode: string,
  variant: BingoVariant
): {
  code: string;
  gridSize: 3 | 5;
  headers: string[];
  cells: (number | null)[];
  signature: string;
} {
  const meta = BINGO_VARIANTS[variant];
  const code = normalizeCardCode(rawCode, variant);
  const rng = mulberry32(fnv1aHash(`${variant}:${code}`));
  const { gridSize, maxNumber, headers } = meta;
  const colSpan = maxNumber / gridSize;

  const columns: number[][] = [];
  for (let c = 0; c < gridSize; c++) {
    const start = c * colSpan + 1;
    const end = (c + 1) * colSpan;
    const pool: number[] = [];
    for (let n = start; n <= end; n++) pool.push(n);
    for (let i = pool.length - 1; i > 0; i--) {
      const j = Math.floor(rng() * (i + 1));
      [pool[i], pool[j]] = [pool[j], pool[i]];
    }
    columns.push(pool.slice(0, gridSize));
  }

  const cells: (number | null)[] = [];
  for (let r = 0; r < gridSize; r++) {
    for (let c = 0; c < gridSize; c++) {
      if (gridSize === 5 && r === 2 && c === 2) {
        cells.push(null); // Classic center FREE space on 5x5
      } else {
        cells.push(columns[c][r]);
      }
    }
  }

  return {
    code,
    gridSize,
    headers,
    cells,
    signature: cells.map((v) => (v === null ? 'F' : String(v))).join(','),
  };
}

function getAllLines(gridSize: 3 | 5): number[][] {
  const lines: number[][] = [];
  // Rows
  for (let r = 0; r < gridSize; r++) {
    const row: number[] = [];
    for (let c = 0; c < gridSize; c++) row.push(r * gridSize + c);
    lines.push(row);
  }
  // Cols
  for (let c = 0; c < gridSize; c++) {
    const col: number[] = [];
    for (let r = 0; r < gridSize; r++) col.push(r * gridSize + c);
    lines.push(col);
  }
  // Diagonals
  const d1: number[] = [];
  const d2: number[] = [];
  for (let i = 0; i < gridSize; i++) {
    d1.push(i * gridSize + i);
    d2.push(i * gridSize + (gridSize - 1 - i));
  }
  lines.push(d1, d2);
  return lines;
}

function getFixedPatternIndices(pattern: BingoPattern, gridSize: 3 | 5): number[] {
  if (gridSize === 3) {
    switch (pattern) {
      case 'four_corners':
        return [0, 2, 6, 8];
      case 'x_pattern':
        return [0, 2, 4, 6, 8];
      case 'plus_pattern':
        return [1, 3, 4, 5, 7];
      case 'outer_frame':
        return [0, 1, 2, 3, 5, 6, 7, 8];
      case 'letter_t':
        return [0, 1, 2, 4, 7];
      case 'letter_l':
        return [0, 3, 6, 7, 8];
      case 'blackout':
        return [0, 1, 2, 3, 4, 5, 6, 7, 8];
      default:
        return [];
    }
  }
  switch (pattern) {
    case 'four_corners':
      return [0, 4, 20, 24];
    case 'x_pattern':
      return [0, 4, 6, 8, 12, 16, 18, 20, 24];
    case 'plus_pattern':
      return [2, 7, 10, 11, 12, 13, 14, 17, 22];
    case 'outer_frame':
      return [0, 1, 2, 3, 4, 5, 9, 10, 14, 15, 19, 20, 21, 22, 23, 24];
    case 'letter_t':
      return [0, 1, 2, 3, 4, 7, 12, 17, 22];
    case 'letter_l':
      return [0, 5, 10, 15, 20, 21, 22, 23, 24];
    case 'blackout':
      return Array.from({ length: 25 }, (_, i) => i);
    default:
      return [];
  }
}

export function evaluateBingoCard(
  cells: (number | null)[],
  gridSize: 3 | 5,
  drawnSet: Set<number>,
  markedSet: Set<number>,
  pattern: BingoPattern
): {
  isBingo: boolean;
  winningIndices: number[];
  remainingToBingo: number;
  matchedCount: number;
} {
  const isCellDone = (idx: number) => {
    const val = cells[idx];
    if (val === null) return true; // FREE space always counts
    return markedSet.has(idx) && drawnSet.has(val);
  };

  let matchedCount = 0;
  for (let i = 0; i < cells.length; i++) {
    const val = cells[i];
    if (val !== null && markedSet.has(i) && drawnSet.has(val)) {
      matchedCount += 1;
    }
  }

  if (pattern === 'any_line') {
    const lines = getAllLines(gridSize);
    let bestMissing: number = gridSize;
    let winningIndices: number[] = [];
    for (const line of lines) {
      const missing = line.filter((idx) => !isCellDone(idx)).length;
      if (missing < bestMissing) {
        bestMissing = missing;
      }
      if (missing === 0 && winningIndices.length === 0) {
        winningIndices = line;
      }
    }
    return {
      isBingo: winningIndices.length > 0,
      winningIndices,
      remainingToBingo: winningIndices.length > 0 ? 0 : bestMissing,
      matchedCount,
    };
  }

  if (pattern === 'two_lines') {
    const lines = getAllLines(gridSize);
    const missingPerLine = lines.map((line) => ({
      line,
      missingSet: new Set(line.filter((idx) => !isCellDone(idx))),
    }));
    const completedLines = missingPerLine.filter((l) => l.missingSet.size === 0);
    if (completedLines.length >= 2) {
      const combined = new Set<number>();
      completedLines[0].line.forEach((i) => combined.add(i));
      completedLines[1].line.forEach((i) => combined.add(i));
      return {
        isBingo: true,
        winningIndices: Array.from(combined),
        remainingToBingo: 0,
        matchedCount,
      };
    }
    let minUnion = gridSize * 2;
    for (let i = 0; i < missingPerLine.length; i++) {
      for (let j = i + 1; j < missingPerLine.length; j++) {
        const union = new Set<number>([
          ...missingPerLine[i].missingSet,
          ...missingPerLine[j].missingSet,
        ]);
        if (union.size < minUnion) {
          minUnion = union.size;
        }
      }
    }
    return {
      isBingo: false,
      winningIndices: [],
      remainingToBingo: minUnion,
      matchedCount,
    };
  }

  const required = getFixedPatternIndices(pattern, gridSize);
  const missing = required.filter((idx) => !isCellDone(idx)).length;
  return {
    isBingo: missing === 0,
    winningIndices: missing === 0 ? required : [],
    remainingToBingo: missing,
    matchedCount,
  };
}
