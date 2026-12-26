import type {
  GameTemplate,
  LivePlayer,
  ScattergoriesActiveChallenge,
  ScattergoriesAnswerEntry,
  ScattergoriesCategoryPack,
  ScattergoriesCategoryReview,
  ScattergoriesLiveState,
  ScattergoriesPlayerRosterEntry,
  ScattergoriesRoundHistoryEntry,
  ScattergoriesSettings,
  ScattergoriesSuperlative,
  SessionPhase,
  SoundEffectName,
} from '../src/types.ts';
import {
  DEFAULT_SCATTERGORIES_SETTINGS,
  SCATTERGORIES_CATEGORY_BANKS,
  SCATTERGORIES_FULL_LETTERS,
  SCATTERGORIES_STANDARD_LETTERS,
  parseCustomCategoriesText,
} from '../src/data/scattergoriesCategories.ts';

const ROLL_ANIMATION_MS = 2300;
const CHALLENGE_DURATION_SEC = 10;

interface InternalScatterPlayerRound {
  isSpectator: boolean;
  answers: string[];
  submitted: boolean[];
  lockedIn: boolean;
  lockedInAtMs: number | null;
}

interface InternalScatterChallenge {
  categoryIndex: number;
  targetPlayerId: string;
  targetPlayerName: string;
  answerText: string;
  challengerId: string;
  challengerName: string;
  endsAt: number;
  durationSec: number;
  votes: Record<string, 'valid' | 'invalid'>;
  resolvedOutcome: 'valid' | 'invalid' | null;
}

interface InternalScatterAnswerMeta {
  hostOverride: 'none' | 'approve' | 'reject';
  linkedGroupId: string | null;
  voteOutcome: 'valid' | 'invalid' | null;
  challengedByPlayerId: string | null;
}

interface InternalScatterStats {
  uniqueAnswersCount: number;
  alliterationBonusTotal: number;
  fastestLockMs: number | null;
  lockInsCount: number;
  challengesWon: number;
}

export interface InternalScattergoriesRuntime {
  settings: ScattergoriesSettings;
  roundNumber: number;
  letter: string | null;
  usedLetters: string[];
  usedCategoryKeys: Set<string>;
  rollNonce: number;
  categories: string[];
  currentQuestionIndex: number;
  questionTransitioning: boolean;
  answeringStartedAtMs: number | null;
  questionStartedAtMs: number | null;
  timerEndsAt: number | null;
  timerDurationSec: number;
  timerPaused: boolean;
  timerPausedRemainingMs: number | null;
  // Scores locked in from prior completed rounds
  cumulativeScores: Record<string, number>;
  // Per-player state for the active round
  playerRound: Record<string, InternalScatterPlayerRound>;
  // Review metadata keyed by `${categoryIndex}:${playerId}`
  answerMeta: Record<string, InternalScatterAnswerMeta>;
  manualGroupCounter: number;
  reviewCategoryIndex: number;
  reviewCategories: ScattergoriesCategoryReview[];
  activeChallenge: InternalScatterChallenge | null;
  roundHistory: ScattergoriesRoundHistoryEntry[];
  statsByPlayer: Record<string, InternalScatterStats>;
  superlatives: ScattergoriesSuperlative[];
  // Timers
  phaseTimer?: NodeJS.Timeout;
  questionAdvanceTimer?: NodeJS.Timeout;
  challengeTimer?: NodeJS.Timeout;
  challengeCloseTimer?: NodeJS.Timeout;
}

export interface ScattergoriesSessionAdapter {
  pin: string;
  phase: SessionPhase;
  players: LivePlayer[];
  scattergories?: InternalScattergoriesRuntime;
  triggerCue: (effect: SoundEffectName, withConfetti?: boolean) => void;
  broadcast: () => void;
  recordHistory: () => void;
}

function clampNum(value: unknown, min: number, max: number, fallback: number): number {
  const n = Number(value);
  if (!Number.isFinite(n)) return fallback;
  return Math.max(min, Math.min(max, Math.round(n)));
}

function sanitizePack(raw: unknown): ScattergoriesCategoryPack {
  if (
    raw === 'classic_mix' ||
    raw === 'pop_culture' ||
    raw === 'all_ages_family' ||
    raw === 'philippines' ||
    raw === 'philippine_agriculture' ||
    raw === 'custom'
  ) {
    return raw;
  }
  return DEFAULT_SCATTERGORIES_SETTINGS.categoryPack;
}

export function sanitizeScattergoriesSettings(
  input?: Partial<ScattergoriesSettings> | null,
  fallback?: ScattergoriesSettings
): ScattergoriesSettings {
  const base = fallback || DEFAULT_SCATTERGORIES_SETTINGS;
  const customCategories = Array.isArray(input?.customCategories)
    ? Array.from(
        new Set(
          input.customCategories
            .map((c) => String(c || '').trim().slice(0, 120))
            .filter(Boolean)
        )
      )
    : typeof (input as { customCategoriesText?: unknown })?.customCategoriesText === 'string'
      ? parseCustomCategoriesText(
          String((input as { customCategoriesText?: unknown }).customCategoriesText)
        )
      : [...(base.customCategories || [])];

  const baseQuestionTimer = clampNum(
    base.questionTimerSec ?? DEFAULT_SCATTERGORIES_SETTINGS.questionTimerSec ?? 20,
    5,
    120,
    20
  );
  let questionTimerSec = baseQuestionTimer;
  if (input?.questionTimerSec !== undefined) {
    questionTimerSec = clampNum(input.questionTimerSec, 5, 120, baseQuestionTimer);
  } else if (
    input?.timerDurationSec !== undefined &&
    Number(input.timerDurationSec) >= 5 &&
    Number(input.timerDurationSec) <= 120
  ) {
    questionTimerSec = clampNum(input.timerDurationSec, 5, 120, baseQuestionTimer);
  }

  return {
    totalRounds: clampNum(input?.totalRounds, 1, 15, base.totalRounds),
    categoriesPerRound:
      Number(input?.categoriesPerRound) === 10
        ? 10
        : Number(input?.categoriesPerRound) === 12
          ? 12
          : base.categoriesPerRound,
    questionTimerSec,
    timerDurationSec: questionTimerSec,
    letterPool:
      input?.letterPool === 'full_26' || input?.letterPool === 'standard_20'
        ? input.letterPool
        : base.letterPool,
    categoryPack:
      input?.categoryPack !== undefined ? sanitizePack(input.categoryPack) : base.categoryPack,
    customCategories,
    alliterationBonus:
      typeof input?.alliterationBonus === 'boolean'
        ? input.alliterationBonus
        : base.alliterationBonus,
    soundEffectsEnabled:
      typeof input?.soundEffectsEnabled === 'boolean'
        ? input.soundEffectsEnabled
        : base.soundEffectsEnabled,
  };
}

export function createScattergoriesRuntime(
  config?: GameTemplate['scattergories']
): InternalScattergoriesRuntime {
  const settings = sanitizeScattergoriesSettings(config?.settings);
  return {
    settings,
    roundNumber: 0,
    letter: null,
    usedLetters: [],
    usedCategoryKeys: new Set(),
    rollNonce: 0,
    categories: [],
    currentQuestionIndex: 0,
    questionTransitioning: false,
    answeringStartedAtMs: null,
    questionStartedAtMs: null,
    timerEndsAt: null,
    timerDurationSec: settings.questionTimerSec ?? 20,
    timerPaused: false,
    timerPausedRemainingMs: null,
    cumulativeScores: {},
    playerRound: {},
    answerMeta: {},
    manualGroupCounter: 0,
    reviewCategoryIndex: 0,
    reviewCategories: [],
    activeChallenge: null,
    roundHistory: [],
    statsByPlayer: {},
    superlatives: [],
  };
}

export function clearScattergoriesTimers(rt?: InternalScattergoriesRuntime) {
  if (!rt) return;
  if (rt.phaseTimer) {
    clearTimeout(rt.phaseTimer);
    rt.phaseTimer = undefined;
  }
  if (rt.questionAdvanceTimer) {
    clearTimeout(rt.questionAdvanceTimer);
    rt.questionAdvanceTimer = undefined;
  }
  if (rt.challengeTimer) {
    clearTimeout(rt.challengeTimer);
    rt.challengeTimer = undefined;
  }
  if (rt.challengeCloseTimer) {
    clearTimeout(rt.challengeCloseTimer);
    rt.challengeCloseTimer = undefined;
  }
}

function getOrCreateStats(rt: InternalScattergoriesRuntime, playerId: string): InternalScatterStats {
  if (!rt.statsByPlayer[playerId]) {
    rt.statsByPlayer[playerId] = {
      uniqueAnswersCount: 0,
      alliterationBonusTotal: 0,
      fastestLockMs: null,
      lockInsCount: 0,
      challengesWon: 0,
    };
  }
  return rt.statsByPlayer[playerId];
}

export function ensureScattergoriesPlayerInit(
  adapter: ScattergoriesSessionAdapter,
  player: LivePlayer
) {
  const rt = adapter.scattergories;
  if (!rt) return;
  if (rt.cumulativeScores[player.id] === undefined) {
    rt.cumulativeScores[player.id] = 0;
  }
  getOrCreateStats(rt, player.id);

  if (!rt.playerRound[player.id]) {
    const isMidRound = adapter.phase !== 'lobby' && adapter.phase !== 'game_over';
    const len = rt.categories.length || rt.settings.categoriesPerRound;
    rt.playerRound[player.id] = {
      isSpectator: isMidRound,
      answers: Array.from({ length: len }, () => ''),
      submitted: Array.from({ length: len }, () => false),
      lockedIn: false,
      lockedInAtMs: null,
    };
  }
}

function shuffleArray<T>(arr: T[]): T[] {
  const copy = [...arr];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

function pickLetter(rt: InternalScattergoriesRuntime): string {
  const pool =
    rt.settings.letterPool === 'full_26'
      ? [...SCATTERGORIES_FULL_LETTERS]
      : [...SCATTERGORIES_STANDARD_LETTERS];
  const available = pool.filter((l) => !rt.usedLetters.includes(l));
  const candidates = available.length > 0 ? available : pool;
  if (available.length === 0) {
    rt.usedLetters = [];
  }
  const chosen = candidates[Math.floor(Math.random() * candidates.length)];
  rt.usedLetters.push(chosen);
  return chosen;
}

function pickCategoriesForRound(rt: InternalScattergoriesRuntime): string[] {
  const count = rt.settings.categoriesPerRound;
  let sourcePool: string[];

  if (rt.settings.categoryPack === 'custom') {
    const custom = rt.settings.customCategories.filter(Boolean);
    sourcePool =
      custom.length >= count
        ? custom
        : [...custom, ...SCATTERGORIES_CATEGORY_BANKS.classic_mix];
  } else {
    sourcePool = [...SCATTERGORIES_CATEGORY_BANKS[rt.settings.categoryPack]];
  }

  const unused = sourcePool.filter((cat) => !rt.usedCategoryKeys.has(cat.toLowerCase()));
  let chosen: string[] = [];

  if (unused.length >= count) {
    chosen = shuffleArray(unused).slice(0, count);
  } else {
    // Exhausted pack: take remaining unused, reset tracker, top up from shuffled pool
    chosen = [...shuffleArray(unused)];
    const chosenKeys = new Set(chosen.map((c) => c.toLowerCase()));
    const extras = shuffleArray(sourcePool).filter((c) => !chosenKeys.has(c.toLowerCase()));
    rt.usedCategoryKeys.clear();
    for (const c of extras) {
      if (chosen.length >= count) break;
      chosen.push(c);
    }
  }

  // Ensure exact count even with tiny edge lists
  if (chosen.length < count) {
    const fallback = shuffleArray(SCATTERGORIES_CATEGORY_BANKS.classic_mix);
    for (const c of fallback) {
      if (chosen.length >= count) break;
      if (!chosen.some((x) => x.toLowerCase() === c.toLowerCase())) {
        chosen.push(c);
      }
    }
  }

  chosen.forEach((c) => rt.usedCategoryKeys.add(c.toLowerCase()));
  return chosen;
}

export function normalizeScatterAnswer(raw: string): string {
  let clean = raw
    .trim()
    .toLowerCase()
    .replace(/&/g, ' and ')
    .replace(/['’`]/g, '')
    .replace(/[^a-z0-9\s]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();

  // Strip leading English articles repeatedly (e.g. "the ", "a ", "an ")
  while (/^(the|a|an)\s+/i.test(clean)) {
    clean = clean.replace(/^(the|a|an)\s+/i, '').trim();
  }
  return clean;
}

export function computeAlliterationBonus(
  raw: string,
  letter: string | null,
  enabled: boolean
): number {
  if (!enabled || !letter) return 0;
  const target = letter.toUpperCase();
  const rawWords = raw
    .trim()
    .split(/[\s\-/]+/)
    .map((w) => w.replace(/^[^a-zA-Z0-9]+|[^a-zA-Z0-9]+$/g, ''))
    .filter(Boolean);

  // Strip leading article so "The Tiny Turtle" counts Tiny + Turtle
  let words = [...rawWords];
  while (words.length > 1 && /^(the|a|an)$/i.test(words[0])) {
    words = words.slice(1);
  }
  if (words.length < 2) return 0;

  let matching = 0;
  for (const w of words) {
    if (w[0]?.toUpperCase() === target) {
      matching += 1;
    }
  }
  if (matching < 2) return 0;
  return Math.min(3, matching - 1);
}

function metaKey(catIdx: number, playerId: string): string {
  return `${catIdx}:${playerId}`;
}

function getOrCreateMeta(
  rt: InternalScattergoriesRuntime,
  catIdx: number,
  playerId: string
): InternalScatterAnswerMeta {
  const k = metaKey(catIdx, playerId);
  if (!rt.answerMeta[k]) {
    rt.answerMeta[k] = {
      hostOverride: 'none',
      linkedGroupId: null,
      voteOutcome: null,
      challengedByPlayerId: null,
    };
  }
  return rt.answerMeta[k];
}

function playCueIfEnabled(
  adapter: ScattergoriesSessionAdapter,
  effect: SoundEffectName,
  withConfetti = false
) {
  if (adapter.scattergories?.settings.soundEffectsEnabled !== false) {
    adapter.triggerCue(effect, withConfetti);
  } else if (withConfetti) {
    adapter.triggerCue('applause', true);
  }
}

function recomputeReviewAndScores(adapter: ScattergoriesSessionAdapter) {
  const rt = adapter.scattergories;
  if (!rt) return;

  const activePlayers = adapter.players.filter((p) => {
    const pr = rt.playerRound[p.id];
    return pr && !pr.isSpectator;
  });

  const roundPointsByPlayer: Record<string, number> = {};
  activePlayers.forEach((p) => {
    roundPointsByPlayer[p.id] = 0;
  });

  rt.reviewCategories = rt.categories.map((prompt, catIdx) => {
    // 1. Gather raw answers
    const draftEntries = activePlayers.map((p) => {
      const pr = rt.playerRound[p.id];
      const rawText = String(pr?.answers[catIdx] || '').trim().slice(0, 80);
      const normalized = normalizeScatterAnswer(rawText);
      const meta = getOrCreateMeta(rt, catIdx, p.id);
      return { p, rawText, normalized, meta };
    });

    // 2. Count exact normalized duplicates (for non-blank entries)
    const normCounts = new Map<string, number>();
    const linkedCounts = new Map<string, number>();
    for (const d of draftEntries) {
      if (!d.normalized) continue;
      normCounts.set(d.normalized, (normCounts.get(d.normalized) || 0) + 1);
      if (d.meta.linkedGroupId) {
        linkedCounts.set(
          d.meta.linkedGroupId,
          (linkedCounts.get(d.meta.linkedGroupId) || 0) + 1
        );
      }
    }

    const nonBlankCount = draftEntries.filter((d) => Boolean(d.rawText)).length;

    // 3. Score each answer respecting overrides, auto-duplicates, manual links, and vote outcomes
    const answers: ScattergoriesAnswerEntry[] = draftEntries.map(
      ({ p, rawText, normalized, meta }) => {
        if (!rawText) {
          return {
            playerId: p.id,
            playerName: p.name,
            rawText: '',
            normalized: '',
            status: 'blank',
            reason: 'blank',
            linkedGroupId: null,
            basePoints: 0,
            alliterationBonus: 0,
            totalPoints: 0,
            challengedByPlayerId: null,
            hostOverride: meta.hostOverride,
          };
        }

        const isManualDup = Boolean(
          meta.linkedGroupId && (linkedCounts.get(meta.linkedGroupId) || 0) >= 2
        );
        const isAutoDup = Boolean(normalized && (normCounts.get(normalized) || 0) >= 2);

        let status: ScattergoriesAnswerEntry['status'] = 'valid';
        let reason: ScattergoriesAnswerEntry['reason'] = 'unique';

        if (meta.hostOverride === 'reject') {
          status = 'invalid';
          reason = 'host_rejected';
        } else if (meta.hostOverride === 'approve') {
          status = 'valid';
          reason = 'host_approved';
        } else if (isManualDup) {
          status = 'duplicate';
          reason = 'manual_duplicate';
        } else if (isAutoDup) {
          status = 'duplicate';
          reason = 'auto_duplicate';
        } else if (meta.voteOutcome === 'invalid') {
          status = 'invalid';
          reason = 'vote_invalid';
        } else if (meta.voteOutcome === 'valid') {
          status = 'valid';
          reason = 'vote_valid';
        }

        const basePoints = status === 'valid' ? 1 : 0;
        const alliterationBonus =
          status === 'valid'
            ? computeAlliterationBonus(rawText, rt.letter, rt.settings.alliterationBonus)
            : 0;
        const totalPoints = basePoints + alliterationBonus;

        roundPointsByPlayer[p.id] = (roundPointsByPlayer[p.id] || 0) + totalPoints;

        return {
          playerId: p.id,
          playerName: p.name,
          rawText,
          normalized,
          status,
          reason,
          linkedGroupId: meta.linkedGroupId,
          basePoints,
          alliterationBonus,
          totalPoints,
          challengedByPlayerId: meta.challengedByPlayerId,
          hostOverride: meta.hostOverride,
        };
      }
    );

    return {
      index: catIdx,
      prompt,
      skippedEmpty: nonBlankCount === 0,
      answers,
    };
  });

  // Update live displayed player scores = cumulative prior rounds + current round total
  for (const p of adapter.players) {
    const prior = rt.cumulativeScores[p.id] || 0;
    const roundPts = roundPointsByPlayer[p.id] || 0;
    p.score = prior + roundPts;
  }
}

function getNextNonEmptyCategoryIndex(
  rt: InternalScattergoriesRuntime,
  fromIndex: number,
  direction: 1 | -1
): number {
  let i = fromIndex;
  while (i >= 0 && i < rt.reviewCategories.length) {
    if (!rt.reviewCategories[i].skippedEmpty) return i;
    i += direction;
  }
  return -1;
}

function getQuestionTimerSec(rt: InternalScattergoriesRuntime): number {
  return clampNum(rt.settings.questionTimerSec ?? DEFAULT_SCATTERGORIES_SETTINGS.questionTimerSec ?? 20, 5, 120, 20);
}

function scheduleQuestionTimer(adapter: ScattergoriesSessionAdapter, durationMs: number) {
  const rt = adapter.scattergories;
  if (!rt) return;
  if (rt.phaseTimer) {
    clearTimeout(rt.phaseTimer);
    rt.phaseTimer = undefined;
  }
  rt.timerPaused = false;
  rt.timerPausedRemainingMs = null;
  rt.timerEndsAt = Date.now() + durationMs;
  rt.phaseTimer = setTimeout(() => {
    rt.phaseTimer = undefined;
    advanceQuestionOrFinish(adapter, true, false);
  }, durationMs);
}

function startCurrentQuestion(adapter: ScattergoriesSessionAdapter, playRevealCue: boolean) {
  const rt = adapter.scattergories;
  if (!rt || adapter.phase !== 'scatter_answering') return;
  if (rt.questionAdvanceTimer) {
    clearTimeout(rt.questionAdvanceTimer);
    rt.questionAdvanceTimer = undefined;
  }
  rt.questionTransitioning = false;
  rt.questionStartedAtMs = Date.now();
  const qSec = getQuestionTimerSec(rt);
  rt.timerDurationSec = qSec;
  scheduleQuestionTimer(adapter, qSec * 1000);
  if (playRevealCue) {
    playCueIfEnabled(adapter, 'reveal');
  }
  adapter.broadcast();
}

function advanceQuestionOrFinish(
  adapter: ScattergoriesSessionAdapter,
  fromTimeout: boolean,
  fromAllSubmitted: boolean
) {
  const rt = adapter.scattergories;
  if (!rt || adapter.phase !== 'scatter_answering') return;

  if (rt.phaseTimer) {
    clearTimeout(rt.phaseTimer);
    rt.phaseTimer = undefined;
  }
  if (rt.questionAdvanceTimer) {
    clearTimeout(rt.questionAdvanceTimer);
    rt.questionAdvanceTimer = undefined;
  }

  const nextIdx = rt.currentQuestionIndex + 1;
  const isLast = nextIdx >= rt.categories.length;

  const commitTransition = () => {
    rt.questionTransitioning = false;
    if (adapter.phase !== 'scatter_answering') return;
    if (isLast) {
      endAnsweringAndStartReview(adapter, fromTimeout);
    } else {
      rt.currentQuestionIndex = nextIdx;
      startCurrentQuestion(adapter, true);
    }
  };

  if (fromAllSubmitted) {
    if (rt.questionTransitioning) return;
    rt.questionTransitioning = true;
    rt.timerEndsAt = null;
    rt.timerPaused = false;
    rt.timerPausedRemainingMs = null;
    playCueIfEnabled(adapter, 'correct');
    adapter.broadcast();
    rt.questionAdvanceTimer = setTimeout(() => {
      rt.questionAdvanceTimer = undefined;
      commitTransition();
    }, 650);
    return;
  }

  if (fromTimeout && !isLast) {
    playCueIfEnabled(adapter, 'paper_scratch');
  }
  commitTransition();
}

function beginRoundRoll(adapter: ScattergoriesSessionAdapter, isReroll = false) {
  const rt = adapter.scattergories;
  if (!rt) return;

  clearScattergoriesTimers(rt);
  rt.activeChallenge = null;
  rt.questionTransitioning = false;

  if (!isReroll) {
    rt.roundNumber += 1;
    rt.categories = pickCategoriesForRound(rt);
    rt.currentQuestionIndex = 0;
    rt.answerMeta = {};
    rt.manualGroupCounter = 0;
    rt.reviewCategories = [];
    rt.reviewCategoryIndex = 0;

    // Activate ALL players (including late joiners from previous round!)
    rt.playerRound = {};
    for (const p of adapter.players) {
      if (rt.cumulativeScores[p.id] === undefined) {
        rt.cumulativeScores[p.id] = 0;
      }
      getOrCreateStats(rt, p.id);
      rt.playerRound[p.id] = {
        isSpectator: false,
        answers: Array.from({ length: rt.categories.length }, () => ''),
        submitted: Array.from({ length: rt.categories.length }, () => false),
        lockedIn: false,
        lockedInAtMs: null,
      };
    }
  } else {
    rt.currentQuestionIndex = 0;
    for (const pr of Object.values(rt.playerRound)) {
      pr.submitted = Array.from({ length: rt.categories.length }, () => false);
      pr.lockedIn = false;
      pr.lockedInAtMs = null;
    }
  }

  rt.letter = pickLetter(rt);
  rt.rollNonce += 1;
  rt.answeringStartedAtMs = null;
  rt.questionStartedAtMs = null;
  rt.timerEndsAt = Date.now() + ROLL_ANIMATION_MS;
  rt.timerDurationSec = getQuestionTimerSec(rt);
  rt.timerPaused = false;
  rt.timerPausedRemainingMs = null;
  adapter.phase = 'scatter_roll';

  playCueIfEnabled(adapter, 'dice_roll');
  adapter.broadcast();

  rt.phaseTimer = setTimeout(() => {
    rt.phaseTimer = undefined;
    startAnsweringPhase(adapter);
  }, ROLL_ANIMATION_MS);
}

function startAnsweringPhase(adapter: ScattergoriesSessionAdapter) {
  const rt = adapter.scattergories;
  if (!rt || adapter.phase !== 'scatter_roll') return;

  adapter.phase = 'scatter_answering';
  rt.currentQuestionIndex = 0;
  rt.answeringStartedAtMs = Date.now();
  startCurrentQuestion(adapter, true);
}

export function startScattergoriesGame(adapter: ScattergoriesSessionAdapter) {
  const rt = adapter.scattergories;
  if (!rt) return;

  clearScattergoriesTimers(rt);
  rt.roundNumber = 0;
  rt.usedLetters = [];
  rt.usedCategoryKeys.clear();
  rt.roundHistory = [];
  rt.superlatives = [];
  rt.cumulativeScores = {};
  rt.statsByPlayer = {};

  for (const p of adapter.players) {
    p.score = 0;
    rt.cumulativeScores[p.id] = 0;
    getOrCreateStats(rt, p.id);
  }

  beginRoundRoll(adapter, false);
}

function endAnsweringAndStartReview(
  adapter: ScattergoriesSessionAdapter,
  fromTimeout: boolean
) {
  const rt = adapter.scattergories;
  if (!rt || adapter.phase !== 'scatter_answering') return;

  clearScattergoriesTimers(rt);
  rt.timerEndsAt = null;
  rt.timerPaused = false;
  rt.timerPausedRemainingMs = null;
  rt.activeChallenge = null;

  recomputeReviewAndScores(adapter);

  if (fromTimeout) {
    playCueIfEnabled(adapter, 'round_buzzer');
  } else {
    playCueIfEnabled(adapter, 'reveal');
  }

  const firstNonEmpty = getNextNonEmptyCategoryIndex(rt, 0, 1);
  if (firstNonEmpty === -1) {
    // Every category was empty -> skip straight to leaderboard
    finishRoundToLeaderboard(adapter);
    return;
  }

  rt.reviewCategoryIndex = firstNonEmpty;
  adapter.phase = 'scatter_review';

  // If the opening category already has auto-duplicates, play stamp sound
  const openingHasDup = rt.reviewCategories[firstNonEmpty]?.answers.some(
    (a) => a.status === 'duplicate'
  );
  if (openingHasDup && !fromTimeout) {
    playCueIfEnabled(adapter, 'stamp_duplicate');
  }
  adapter.broadcast();
}

function resolveActiveChallenge(adapter: ScattergoriesSessionAdapter) {
  const rt = adapter.scattergories;
  if (!rt || !rt.activeChallenge || rt.activeChallenge.resolvedOutcome) return;

  if (rt.challengeTimer) {
    clearTimeout(rt.challengeTimer);
    rt.challengeTimer = undefined;
  }

  const ch = rt.activeChallenge;
  const voteValues = Object.values(ch.votes);
  const validVotes = voteValues.filter((v) => v === 'valid').length;
  const invalidVotes = voteValues.filter((v) => v === 'invalid').length;

  // Ties default to 'valid'
  const outcome: 'valid' | 'invalid' = invalidVotes > validVotes ? 'invalid' : 'valid';
  ch.resolvedOutcome = outcome;

  const meta = getOrCreateMeta(rt, ch.categoryIndex, ch.targetPlayerId);
  meta.voteOutcome = outcome;

  if (outcome === 'invalid' && ch.challengerId !== 'host') {
    const cStats = getOrCreateStats(rt, ch.challengerId);
    cStats.challengesWon += 1;
  }

  recomputeReviewAndScores(adapter);
  playCueIfEnabled(adapter, outcome === 'invalid' ? 'stamp_duplicate' : 'correct');
  adapter.broadcast();

  if (rt.challengeCloseTimer) {
    clearTimeout(rt.challengeCloseTimer);
  }
  rt.challengeCloseTimer = setTimeout(() => {
    rt.challengeCloseTimer = undefined;
    if (rt.activeChallenge && rt.activeChallenge.resolvedOutcome) {
      rt.activeChallenge = null;
      adapter.broadcast();
    }
  }, 1900);
}

function startChallengeVote(
  adapter: ScattergoriesSessionAdapter,
  categoryIndex: number,
  targetPlayerId: string,
  challengerId: string,
  challengerName: string
): boolean {
  const rt = adapter.scattergories;
  if (!rt || adapter.phase !== 'scatter_review') return false;
  if (rt.activeChallenge) return false;

  const cat = rt.reviewCategories[categoryIndex];
  if (!cat) return false;
  const entry = cat.answers.find((a) => a.playerId === targetPlayerId);
  if (!entry || entry.status === 'blank') return false;
  if (challengerId !== 'host' && challengerId === targetPlayerId) return false;

  const meta = getOrCreateMeta(rt, categoryIndex, targetPlayerId);
  meta.challengedByPlayerId = challengerId;

  rt.activeChallenge = {
    categoryIndex,
    targetPlayerId,
    targetPlayerName: entry.playerName,
    answerText: entry.rawText,
    challengerId,
    challengerName,
    endsAt: Date.now() + CHALLENGE_DURATION_SEC * 1000,
    durationSec: CHALLENGE_DURATION_SEC,
    votes: {},
    resolvedOutcome: null,
  };

  if (rt.challengeTimer) {
    clearTimeout(rt.challengeTimer);
  }
  rt.challengeTimer = setTimeout(() => {
    rt.challengeTimer = undefined;
    resolveActiveChallenge(adapter);
  }, CHALLENGE_DURATION_SEC * 1000);

  playCueIfEnabled(adapter, 'chime_think');
  adapter.broadcast();
  return true;
}

function commitRoundStatsAndScores(adapter: ScattergoriesSessionAdapter) {
  const rt = adapter.scattergories;
  if (!rt) return;

  recomputeReviewAndScores(adapter);
  const pointsByPlayer: Record<string, number> = {};

  for (const cat of rt.reviewCategories) {
    for (const ans of cat.answers) {
      if (ans.status === 'valid') {
        const stats = getOrCreateStats(rt, ans.playerId);
        stats.uniqueAnswersCount += 1;
        stats.alliterationBonusTotal += ans.alliterationBonus;
      }
      if (ans.totalPoints > 0) {
        pointsByPlayer[ans.playerId] = (pointsByPlayer[ans.playerId] || 0) + ans.totalPoints;
      }
    }
  }

  for (const p of adapter.players) {
    const pts = pointsByPlayer[p.id] || 0;
    rt.cumulativeScores[p.id] = (rt.cumulativeScores[p.id] || 0) + pts;
    p.score = rt.cumulativeScores[p.id];
  }

  rt.roundHistory.push({
    roundNumber: rt.roundNumber,
    letter: rt.letter || '?',
    categoriesCount: rt.categories.length,
    pointsByPlayer,
  });
}

function computeSuperlatives(adapter: ScattergoriesSessionAdapter): ScattergoriesSuperlative[] {
  const rt = adapter.scattergories;
  if (!rt || adapter.players.length === 0) return [];

  const out: ScattergoriesSuperlative[] = [];

  // Most Unique Answers
  let bestUnique: { p: LivePlayer; val: number } | null = null;
  // Alliteration Master
  let bestAllit: { p: LivePlayer; val: number } | null = null;
  // Fastest Lock-In
  let bestFast: { p: LivePlayer; val: number } | null = null;
  // Sharpest Eye (challenges won)
  let bestCritic: { p: LivePlayer; val: number } | null = null;

  for (const p of adapter.players) {
    const st = rt.statsByPlayer[p.id];
    if (!st) continue;
    if (st.uniqueAnswersCount > 0 && (!bestUnique || st.uniqueAnswersCount > bestUnique.val)) {
      bestUnique = { p, val: st.uniqueAnswersCount };
    }
    if (
      st.alliterationBonusTotal > 0 &&
      (!bestAllit || st.alliterationBonusTotal > bestAllit.val)
    ) {
      bestAllit = { p, val: st.alliterationBonusTotal };
    }
    if (st.fastestLockMs !== null && (!bestFast || st.fastestLockMs < bestFast.val)) {
      bestFast = { p, val: st.fastestLockMs };
    }
    if (st.challengesWon > 0 && (!bestCritic || st.challengesWon > bestCritic.val)) {
      bestCritic = { p, val: st.challengesWon };
    }
  }

  if (bestUnique) {
    out.push({
      id: 'most_unique',
      title: 'Most Unique Answers',
      playerId: bestUnique.p.id,
      playerName: bestUnique.p.name,
      statLabel: `${bestUnique.val} valid unique`,
    });
  }
  if (bestAllit) {
    out.push({
      id: 'alliteration_master',
      title: 'Alliteration Master',
      playerId: bestAllit.p.id,
      playerName: bestAllit.p.name,
      statLabel: `+${bestAllit.val} bonus pts`,
    });
  }
  if (bestFast) {
    out.push({
      id: 'fastest_lock',
      title: 'Fastest Lock-In',
      playerId: bestFast.p.id,
      playerName: bestFast.p.name,
      statLabel: `${(bestFast.val / 1000).toFixed(1)}s`,
    });
  }
  if (bestCritic) {
    out.push({
      id: 'sharpest_eye',
      title: 'Sharpest Eye',
      playerId: bestCritic.p.id,
      playerName: bestCritic.p.name,
      statLabel: `${bestCritic.val} challenge${bestCritic.val === 1 ? '' : 's'} won`,
    });
  }

  return out;
}

function finishRoundToLeaderboard(adapter: ScattergoriesSessionAdapter) {
  const rt = adapter.scattergories;
  if (!rt) return;

  clearScattergoriesTimers(rt);
  rt.activeChallenge = null;
  commitRoundStatsAndScores(adapter);

  if (rt.roundNumber >= rt.settings.totalRounds) {
    rt.superlatives = computeSuperlatives(adapter);
    adapter.phase = 'game_over';
    playCueIfEnabled(adapter, 'victory', true);
    adapter.recordHistory();
    adapter.broadcast();
    return;
  }

  adapter.phase = 'scatter_round_leaderboard';
  playCueIfEnabled(adapter, 'applause', true);
  adapter.broadcast();
}

export function handleScattergoriesPlayerAction(
  adapter: ScattergoriesSessionAdapter,
  playerId: string,
  type: string,
  msg: Record<string, unknown>
): boolean {
  const rt = adapter.scattergories;
  if (!rt) return false;
  const player = adapter.players.find((p) => p.id === playerId);
  if (!player) return false;
  ensureScattergoriesPlayerInit(adapter, player);
  const pr = rt.playerRound[playerId];
  if (!pr) return false;

  switch (type) {
    case 'player:scatter_update_answers': {
      if (adapter.phase !== 'scatter_answering' || pr.isSpectator || rt.questionTransitioning) {
        return true;
      }
      if (typeof msg.index === 'number') {
        const idx = Math.floor(msg.index);
        if (idx === rt.currentQuestionIndex && idx >= 0 && idx < rt.categories.length) {
          if (!pr.submitted[idx]) {
            pr.answers[idx] = String(msg.value ?? '').slice(0, 80);
          }
        }
      } else if (Array.isArray(msg.answers)) {
        const rawAnswers = msg.answers;
        const idx = rt.currentQuestionIndex;
        if (idx >= 0 && idx < rt.categories.length && !pr.submitted[idx]) {
          pr.answers[idx] = String(rawAnswers[idx] ?? '').slice(0, 80);
        }
      }
      adapter.broadcast();
      return true;
    }

    case 'player:scatter_lock_in': {
      if (adapter.phase !== 'scatter_answering' || pr.isSpectator || rt.questionTransitioning) {
        return true;
      }
      const qIdx =
        typeof msg.index === 'number'
          ? Math.floor(msg.index)
          : rt.currentQuestionIndex;
      if (qIdx !== rt.currentQuestionIndex || qIdx < 0 || qIdx >= rt.categories.length) {
        return true;
      }

      if (msg.value !== undefined) {
        pr.answers[qIdx] = String(msg.value ?? '').slice(0, 80);
      } else if (Array.isArray(msg.answers)) {
        const rawAnswers = msg.answers;
        pr.answers[qIdx] = String(rawAnswers[qIdx] ?? '').slice(0, 80);
      }

      if (msg.unlock === true) {
        pr.submitted[qIdx] = false;
        pr.lockedIn = false;
        adapter.broadcast();
        return true;
      }

      if (!pr.submitted[qIdx]) {
        pr.submitted[qIdx] = true;
        pr.lockedIn = true;
        const elapsed = rt.questionStartedAtMs
          ? Math.max(300, Date.now() - rt.questionStartedAtMs)
          : null;
        pr.lockedInAtMs = elapsed;
        if (elapsed !== null && pr.answers[qIdx]?.trim()) {
          const st = getOrCreateStats(rt, playerId);
          st.lockInsCount += 1;
          if (st.fastestLockMs === null || elapsed < st.fastestLockMs) {
            st.fastestLockMs = elapsed;
          }
        }
      }

      // Auto push through when all connected active players have answered the current question!
      const activePlayers = adapter.players.filter((p) => {
        const r = rt.playerRound[p.id];
        return r && !r.isSpectator && p.connected;
      });
      if (
        activePlayers.length > 0 &&
        activePlayers.every((p) => Boolean(rt.playerRound[p.id]?.submitted[qIdx]))
      ) {
        advanceQuestionOrFinish(adapter, false, true);
        return true;
      }
      adapter.broadcast();
      return true;
    }

    case 'player:scatter_challenge': {
      if (adapter.phase !== 'scatter_review' || pr.isSpectator) return true;
      const catIdx = Number(msg.categoryIndex ?? rt.reviewCategoryIndex);
      const targetId = String(msg.targetPlayerId || '');
      startChallengeVote(adapter, catIdx, targetId, player.id, player.name);
      return true;
    }

    case 'player:scatter_vote_challenge': {
      if (adapter.phase !== 'scatter_review' || !rt.activeChallenge) return true;
      if (rt.activeChallenge.resolvedOutcome) return true;
      if (player.id === rt.activeChallenge.targetPlayerId) return true; // submitter cannot vote
      const vote = msg.vote === 'invalid' ? 'invalid' : msg.vote === 'valid' ? 'valid' : null;
      if (!vote) return true;

      rt.activeChallenge.votes[player.id] = vote;

      // Auto-resolve early when all eligible connected players have voted
      const eligible = adapter.players.filter(
        (p) => p.connected && p.id !== rt.activeChallenge?.targetPlayerId
      );
      if (
        eligible.length > 0 &&
        eligible.every((p) => Boolean(rt.activeChallenge?.votes[p.id]))
      ) {
        resolveActiveChallenge(adapter);
        return true;
      }
      adapter.broadcast();
      return true;
    }

    default:
      return false;
  }
}

export function handleScattergoriesHostAction(
  adapter: ScattergoriesSessionAdapter,
  type: string,
  msg: Record<string, unknown>
): boolean {
  const rt = adapter.scattergories;
  if (!rt) return false;

  switch (type) {
    case 'host:scatter_update_settings': {
      const next = sanitizeScattergoriesSettings(
        msg.settings as Partial<ScattergoriesSettings>,
        rt.settings
      );
      rt.settings = next;
      adapter.broadcast();
      return true;
    }

    case 'host:scatter_reroll_letter': {
      if (adapter.phase !== 'scatter_roll' && adapter.phase !== 'scatter_answering') {
        return true;
      }
      beginRoundRoll(adapter, true);
      return true;
    }

    case 'host:scatter_adjust_timer': {
      if (adapter.phase !== 'scatter_answering' || rt.questionTransitioning) return true;
      const action = String(msg.action || '');
      if (action === 'pause' && !rt.timerPaused && rt.timerEndsAt) {
        const rem = Math.max(1000, rt.timerEndsAt - Date.now());
        if (rt.phaseTimer) {
          clearTimeout(rt.phaseTimer);
          rt.phaseTimer = undefined;
        }
        rt.timerPaused = true;
        rt.timerPausedRemainingMs = rem;
        rt.timerEndsAt = null;
        adapter.broadcast();
      } else if (action === 'resume' && rt.timerPaused) {
        const rem = Math.max(1000, rt.timerPausedRemainingMs || 10000);
        scheduleQuestionTimer(adapter, rem);
        adapter.broadcast();
      } else if (action === 'add_sec') {
        const deltaSec = clampNum(msg.deltaSec, -60, 120, 10);
        if (rt.timerPaused) {
          rt.timerPausedRemainingMs = Math.max(
            2000,
            (rt.timerPausedRemainingMs || 0) + deltaSec * 1000
          );
        } else if (rt.timerEndsAt) {
          const nextRem = Math.max(2000, rt.timerEndsAt - Date.now() + deltaSec * 1000);
          scheduleQuestionTimer(adapter, nextRem);
        }
        adapter.broadcast();
      } else if (action === 'set_default') {
        const nextSec = clampNum(msg.seconds, 5, 120, 20);
        rt.settings = {
          ...rt.settings,
          questionTimerSec: nextSec,
          timerDurationSec: nextSec,
        };
        adapter.broadcast();
      }
      return true;
    }

    case 'host:scatter_next_question': {
      if (adapter.phase !== 'scatter_answering') return true;
      advanceQuestionOrFinish(adapter, false, false);
      return true;
    }

    case 'host:scatter_end_answering': {
      if (adapter.phase !== 'scatter_answering') return true;
      endAnsweringAndStartReview(adapter, false);
      return true;
    }

    case 'host:scatter_review_nav': {
      if (adapter.phase !== 'scatter_review') return true;
      if (rt.activeChallenge && !rt.activeChallenge.resolvedOutcome) {
        resolveActiveChallenge(adapter);
      }
      const dir = msg.direction === 'prev' ? -1 : 1;
      if (typeof msg.index === 'number') {
        const clamped = Math.max(0, Math.min(rt.reviewCategories.length - 1, Math.floor(msg.index)));
        if (!rt.reviewCategories[clamped]?.skippedEmpty) {
          rt.reviewCategoryIndex = clamped;
          playCueIfEnabled(adapter, 'paper_scratch');
          adapter.broadcast();
        }
        return true;
      }

      const nextIdx = getNextNonEmptyCategoryIndex(
        rt,
        rt.reviewCategoryIndex + dir,
        dir
      );
      if (nextIdx === -1) {
        if (dir === 1) {
          finishRoundToLeaderboard(adapter);
        }
        return true;
      }
      rt.reviewCategoryIndex = nextIdx;
      const hasDup = rt.reviewCategories[nextIdx]?.answers.some((a) => a.status === 'duplicate');
      playCueIfEnabled(adapter, hasDup ? 'stamp_duplicate' : 'paper_scratch');
      adapter.broadcast();
      return true;
    }

    case 'host:scatter_challenge': {
      const catIdx = Number(msg.categoryIndex ?? rt.reviewCategoryIndex);
      const targetId = String(msg.targetPlayerId || '');
      startChallengeVote(adapter, catIdx, targetId, 'host', 'Host');
      return true;
    }

    case 'host:scatter_resolve_challenge': {
      resolveActiveChallenge(adapter);
      return true;
    }

    case 'host:scatter_override_answer': {
      if (adapter.phase !== 'scatter_review') return true;
      const catIdx = Number(msg.categoryIndex ?? rt.reviewCategoryIndex);
      const targetId = String(msg.targetPlayerId || '');
      const mode = msg.override === 'approve' || msg.override === 'reject' ? msg.override : 'none';
      const meta = getOrCreateMeta(rt, catIdx, targetId);
      meta.hostOverride = mode;
      recomputeReviewAndScores(adapter);
      playCueIfEnabled(
        adapter,
        mode === 'reject' ? 'paper_scratch' : mode === 'approve' ? 'correct' : 'reveal'
      );
      adapter.broadcast();
      return true;
    }

    case 'host:scatter_link_duplicates': {
      if (adapter.phase !== 'scatter_review') return true;
      const catIdx = Number(msg.categoryIndex ?? rt.reviewCategoryIndex);
      const playerIds = Array.isArray(msg.playerIds)
        ? Array.from(new Set(msg.playerIds.map((id) => String(id || '')).filter(Boolean)))
        : [];
      if (playerIds.length < 2) return true;

      // Reuse an existing group if any selected player is already linked
      let groupId: string | null = null;
      for (const pid of playerIds) {
        const m = getOrCreateMeta(rt, catIdx, pid);
        if (m.linkedGroupId) {
          groupId = m.linkedGroupId;
          break;
        }
      }
      if (!groupId) {
        rt.manualGroupCounter += 1;
        groupId = `dup_${rt.manualGroupCounter}`;
      }
      for (const pid of playerIds) {
        const m = getOrCreateMeta(rt, catIdx, pid);
        m.linkedGroupId = groupId;
        if (m.hostOverride === 'approve') m.hostOverride = 'none';
      }
      recomputeReviewAndScores(adapter);
      playCueIfEnabled(adapter, 'stamp_duplicate');
      adapter.broadcast();
      return true;
    }

    case 'host:scatter_unlink_duplicate': {
      if (adapter.phase !== 'scatter_review') return true;
      const catIdx = Number(msg.categoryIndex ?? rt.reviewCategoryIndex);
      const targetId = String(msg.targetPlayerId || '');
      const meta = getOrCreateMeta(rt, catIdx, targetId);
      const oldGroup = meta.linkedGroupId;
      meta.linkedGroupId = null;
      if (oldGroup) {
        const remaining = adapter.players.filter(
          (p) => rt.answerMeta[metaKey(catIdx, p.id)]?.linkedGroupId === oldGroup
        );
        if (remaining.length === 1) {
          rt.answerMeta[metaKey(catIdx, remaining[0].id)].linkedGroupId = null;
        }
      }
      recomputeReviewAndScores(adapter);
      playCueIfEnabled(adapter, 'reveal');
      adapter.broadcast();
      return true;
    }

    case 'host:scatter_finish_round': {
      if (adapter.phase !== 'scatter_review') return true;
      finishRoundToLeaderboard(adapter);
      return true;
    }

    case 'host:scatter_next_round': {
      if (adapter.phase !== 'scatter_round_leaderboard') return true;
      if (rt.roundNumber >= rt.settings.totalRounds) {
        rt.superlatives = computeSuperlatives(adapter);
        adapter.phase = 'game_over';
        playCueIfEnabled(adapter, 'victory', true);
        adapter.recordHistory();
        adapter.broadcast();
        return true;
      }
      beginRoundRoll(adapter, false);
      return true;
    }

    case 'host:scatter_play_again': {
      startScattergoriesGame(adapter);
      return true;
    }

    default:
      return false;
  }
}

export function buildScattergoriesPublicView(
  adapter: ScattergoriesSessionAdapter,
  viewerPlayerId?: string,
  _isHost = false
): ScattergoriesLiveState | undefined {
  const rt = adapter.scattergories;
  if (!rt) return undefined;

  const isReviewOrLater =
    adapter.phase === 'scatter_review' ||
    adapter.phase === 'scatter_round_leaderboard' ||
    adapter.phase === 'game_over';

  const roster: ScattergoriesPlayerRosterEntry[] = adapter.players
    .map((p) => {
      const pr = rt.playerRound[p.id];
      const prior = rt.cumulativeScores[p.id] || 0;
      const latestHist =
        adapter.phase === 'scatter_round_leaderboard' || adapter.phase === 'game_over'
          ? rt.roundHistory[rt.roundHistory.length - 1]?.pointsByPlayer[p.id] || 0
          : p.score - prior;
      const answeredCount = pr ? pr.answers.filter((a) => a.trim().length > 0).length : 0;

      const currentSubmitted = Boolean(
        pr && pr.submitted[rt.currentQuestionIndex]
      );
      return {
        playerId: p.id,
        playerName: p.name,
        score: p.score,
        roundScore: latestHist,
        connected: p.connected,
        isSpectator: pr ? pr.isSpectator : false,
        lockedIn: currentSubmitted,
        currentQuestionSubmitted: currentSubmitted,
        answeredCount,
        lockedInAtMs: pr ? pr.lockedInAtMs : null,
      };
    })
    .sort((a, b) => b.score - a.score);

  let challengeView: ScattergoriesActiveChallenge | null = null;
  if (rt.activeChallenge) {
    const ch = rt.activeChallenge;
    const voteVals = Object.values(ch.votes);
    const eligibleCount = adapter.players.filter(
      (p) => p.connected && p.id !== ch.targetPlayerId
    ).length;
    challengeView = {
      categoryIndex: ch.categoryIndex,
      targetPlayerId: ch.targetPlayerId,
      targetPlayerName: ch.targetPlayerName,
      answerText: ch.answerText,
      challengerId: ch.challengerId,
      challengerName: ch.challengerName,
      endsAt: ch.endsAt,
      durationSec: ch.durationSec,
      validVotes: voteVals.filter((v) => v === 'valid').length,
      invalidVotes: voteVals.filter((v) => v === 'invalid').length,
      eligibleVoterCount: eligibleCount,
      votedPlayerIds: Object.keys(ch.votes),
      resolvedOutcome: ch.resolvedOutcome,
    };
  }

  const viewerRound = viewerPlayerId ? rt.playerRound[viewerPlayerId] : undefined;
  const myAnswers =
    viewerPlayerId && viewerRound
      ? [...viewerRound.answers]
      : [];
  const myCurrentSubmitted = Boolean(
    viewerRound && viewerRound.submitted[rt.currentQuestionIndex]
  );

  return {
    settings: rt.settings,
    roundNumber: rt.roundNumber,
    totalRounds: rt.settings.totalRounds,
    letter: rt.letter,
    usedLetters: [...rt.usedLetters],
    rollNonce: rt.rollNonce,
    categories: adapter.phase === 'lobby' ? [] : [...rt.categories],
    currentQuestionIndex: rt.currentQuestionIndex,
    totalQuestions: rt.categories.length,
    questionTransitioning: rt.questionTransitioning,
    timerEndsAt: rt.timerEndsAt,
    timerDurationSec: rt.timerDurationSec,
    timerPaused: rt.timerPaused,
    timerPausedRemainingSec:
      rt.timerPaused && rt.timerPausedRemainingMs !== null
        ? Math.max(0, Math.ceil(rt.timerPausedRemainingMs / 1000))
        : null,
    players: roster,
    reviewCategoryIndex: rt.reviewCategoryIndex,
    // Keep other players' answers hidden until answering ends!
    reviewCategories: isReviewOrLater ? rt.reviewCategories : [],
    activeChallenge: challengeView,
    roundHistory: rt.roundHistory,
    superlatives: rt.superlatives,
    myIsSpectator: viewerRound ? viewerRound.isSpectator : false,
    myAnswers,
    myLockedIn: myCurrentSubmitted,
    myCurrentSubmitted,
    myChallengeVote:
      viewerPlayerId && rt.activeChallenge
        ? rt.activeChallenge.votes[viewerPlayerId] || null
        : null,
  };
}
