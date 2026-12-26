import type {
  GameTemplate,
  LivePlayer,
  SessionPhase,
  Smarter5thCustomQuestion,
  Smarter5thLiveState,
  Smarter5thPack,
  Smarter5thPlayerRosterEntry,
  Smarter5thSettings,
  Smarter5thVoteOptionView,
  SoundEffectName,
} from '../src/types.ts';
import {
  getQuestionsForSmarter5thPack,
  pickFourCategoryVoteQuestions,
  SMARTER_5TH_GRADE_POINTS,
  type Smarter5thQuestion,
} from '../src/data/smarterThan5thGraderQuestions.ts';

export interface InternalSmarterQuestionCandidate {
  tileId: string;
  sourceQuestionId: string;
  grade: 1 | 2 | 3 | 4 | 5 | 6;
  points: number;
  subjectGroup: string;
  subCategory: string;
  question: string;
  options: [string, string, string, string];
  correctIndex: number;
  correctAnswer: string;
}

export interface InternalSmarterPlayerState {
  eliminated: boolean;
  cheatUsed: boolean;
  lastOutcome: 'pending' | 'correct' | 'wrong' | 'timeout' | 'spectating' | null;
  lastPointsDelta: number;
}

export interface InternalSmarter5thRuntime {
  settings: Smarter5thSettings;
  customQuestions: Smarter5thCustomQuestion[];
  currentGrade: 1 | 2 | 3 | 4 | 5 | 6;
  questionNumberInGrade: 1 | 2;
  questionsCompleted: number;
  usedQuestionIds: Set<string>;
  usedSubCatsInCurrentGrade: Set<string>;
  voteOptions: InternalSmarterQuestionCandidate[];
  categoryVotes: Record<string, string>; // playerId -> tileId
  winningVoteTileId: string | null;
  activeQuestion: InternalSmarterQuestionCandidate | null;
  answersLocked: boolean;
  isFinalRound: boolean;
  playerStates: Record<string, InternalSmarterPlayerState>;
  answers: Record<string, number>;
  cheatSuggestions: Record<
    string,
    { optionIndex: number; optionText: string; classmateName: string }
  >;
  timerEndsAt: number | null;
  timerDurationSec: number;
  lastRoundSummary: {
    correctCount: number;
    eliminatedNames: string[];
    allEliminated: boolean;
  } | null;
  eliminatedInCurrentGradeNames: string[];
  gradeSummary: {
    grade: 1 | 2 | 3 | 4 | 5 | 6;
    survivorNames: string[];
    eliminatedInGradeNames: string[];
  } | null;
  questionTimer?: NodeJS.Timeout;
}

export interface Smarter5thSessionAdapter {
  pin: string;
  phase: SessionPhase;
  players: LivePlayer[];
  smarter5th?: InternalSmarter5thRuntime;
  triggerCue: (effect: SoundEffectName, withConfetti?: boolean) => void;
  broadcast: () => void;
  sendToPlayer: (playerId: string, payload: Record<string, unknown>) => void;
  recordHistory: () => void;
}

const CLASSMATE_NAMES = [
  'Maya (5th Grade Whiz)',
  'Ethan (Math Captain)',
  'Sofia (Science Star)',
  'Lucas (History Buff)',
  'Chloe (Spelling Champ)',
];

function shuffleOptionsWithCorrect(
  options: [string, string, string, string],
  correctAnswer: string
): { options: [string, string, string, string]; correctIndex: number } {
  const copy = [...options] as [string, string, string, string];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  const idx = copy.indexOf(correctAnswer);
  return {
    options: copy,
    correctIndex: idx >= 0 ? idx : 0,
  };
}

function resolveSmarter5thPack(raw?: string): Smarter5thPack {
  if (
    raw === 'agriculture' ||
    raw === 'philippines' ||
    raw === 'ph_politics' ||
    raw === 'opm_music' ||
    raw === 'anime_pop' ||
    raw === 'world_travel'
  ) {
    return raw;
  }
  return 'classroom';
}

function getMergedQuestionPool(s: InternalSmarter5thRuntime): Smarter5thQuestion[] {
  const basePool = getQuestionsForSmarter5thPack(resolveSmarter5thPack(s.settings.pack));
  return [
    ...basePool,
    ...(s.customQuestions || []).map((cq) => ({
      ...cq,
      subjectGroup: cq.subjectGroup,
      subCategory: cq.subCategory,
    })),
  ];
}

export function createSmarter5thRuntime(
  config?: GameTemplate['smarter5th']
): InternalSmarter5thRuntime {
  const settings: Smarter5thSettings = {
    pack: resolveSmarter5thPack(config?.settings?.pack),
    answerTimerSec:
      config?.settings?.answerTimerSec && config.settings.answerTimerSec >= 8
        ? Math.min(90, Math.round(config.settings.answerTimerSec))
        : 20,
    finalTimerSec:
      config?.settings?.finalTimerSec && config.settings.finalTimerSec >= 10
        ? Math.min(120, Math.round(config.settings.finalTimerSec))
        : 25,
  };

  return {
    settings,
    customQuestions: Array.isArray(config?.customQuestions)
      ? JSON.parse(JSON.stringify(config.customQuestions))
      : [],
    currentGrade: 1,
    questionNumberInGrade: 1,
    questionsCompleted: 0,
    usedQuestionIds: new Set<string>(),
    usedSubCatsInCurrentGrade: new Set<string>(),
    voteOptions: [],
    categoryVotes: {},
    winningVoteTileId: null,
    activeQuestion: null,
    answersLocked: false,
    isFinalRound: false,
    playerStates: {},
    answers: {},
    cheatSuggestions: {},
    timerEndsAt: null,
    timerDurationSec: settings.answerTimerSec,
    lastRoundSummary: null,
    eliminatedInCurrentGradeNames: [],
    gradeSummary: null,
  };
}

export function clearSmarter5thTimers(runtime?: InternalSmarter5thRuntime) {
  if (!runtime) return;
  if (runtime.questionTimer) {
    clearTimeout(runtime.questionTimer);
    runtime.questionTimer = undefined;
  }
}

export function ensureSmarter5thPlayerInit(
  adapter: Smarter5thSessionAdapter,
  player: LivePlayer
) {
  const s = adapter.smarter5th;
  if (!s) return;
  if (s.playerStates[player.id]) return;

  const gameAlreadyProgressed =
    adapter.phase !== 'lobby' &&
    (s.questionsCompleted > 0 ||
      s.currentGrade > 1 ||
      adapter.phase === 'smarter_question' ||
      adapter.phase === 'smarter_reveal' ||
      adapter.phase === 'smarter_final_question' ||
      adapter.phase === 'smarter_final_reveal');

  s.playerStates[player.id] = {
    eliminated: gameAlreadyProgressed,
    cheatUsed: false,
    lastOutcome: gameAlreadyProgressed ? 'spectating' : null,
    lastPointsDelta: 0,
  };
}

function getActiveSurvivors(adapter: Smarter5thSessionAdapter): LivePlayer[] {
  const s = adapter.smarter5th;
  if (!s) return [];
  return adapter.players.filter((p) => !s.playerStates[p.id]?.eliminated);
}

function prepareCategoryVote(adapter: Smarter5thSessionAdapter) {
  const s = adapter.smarter5th;
  if (!s) return;
  clearSmarter5thTimers(s);

  const pack = resolveSmarter5thPack(s.settings.pack);
  const pool = getMergedQuestionPool(s);
  const rawFour = pickFourCategoryVoteQuestions(
    pool,
    s.currentGrade,
    s.usedQuestionIds,
    s.usedSubCatsInCurrentGrade,
    getQuestionsForSmarter5thPack(pack)
  );

  s.voteOptions = rawFour.map((q, idx) => {
    const shuffled = shuffleOptionsWithCorrect(q.options, q.correctAnswer);
    return {
      tileId: `g${s.currentGrade}_q${s.questionNumberInGrade}_opt${idx + 1}`,
      sourceQuestionId: q.id,
      grade: s.currentGrade,
      points: SMARTER_5TH_GRADE_POINTS[s.currentGrade],
      subjectGroup: q.subjectGroup,
      subCategory: q.subCategory,
      question: q.question,
      options: shuffled.options,
      correctIndex: shuffled.correctIndex,
      correctAnswer: q.correctAnswer,
    };
  });

  s.categoryVotes = {};
  s.winningVoteTileId = null;
  s.activeQuestion = null;
  s.answersLocked = false;
  s.answers = {};
  s.cheatSuggestions = {};
  s.timerEndsAt = null;
  s.lastRoundSummary = null;
  s.gradeSummary = null;

  adapter.phase = 'smarter_category_vote';
  adapter.triggerCue('reveal');
  adapter.broadcast();
}

function computeWinningVoteCandidate(
  s: InternalSmarter5thRuntime
): InternalSmarterQuestionCandidate | null {
  if (s.voteOptions.length === 0) return null;

  const counts = new Map<string, number>();
  for (const opt of s.voteOptions) counts.set(opt.tileId, 0);
  for (const tileId of Object.values(s.categoryVotes)) {
    if (counts.has(tileId)) {
      counts.set(tileId, (counts.get(tileId) || 0) + 1);
    }
  }

  let maxVotes = -1;
  let tied: InternalSmarterQuestionCandidate[] = [];
  for (const opt of s.voteOptions) {
    const c = counts.get(opt.tileId) || 0;
    if (c > maxVotes) {
      maxVotes = c;
      tied = [opt];
    } else if (c === maxVotes) {
      tied.push(opt);
    }
  }

  if (tied.length === 0) return s.voteOptions[0];
  return tied[Math.floor(Math.random() * tied.length)];
}

export function startSmarter5thGame(adapter: Smarter5thSessionAdapter) {
  const s = adapter.smarter5th;
  if (!s) return;
  clearSmarter5thTimers(s);

  s.currentGrade = 1;
  s.questionNumberInGrade = 1;
  s.questionsCompleted = 0;
  s.usedQuestionIds = new Set<string>();
  s.usedSubCatsInCurrentGrade = new Set<string>();
  s.voteOptions = [];
  s.categoryVotes = {};
  s.winningVoteTileId = null;
  s.activeQuestion = null;
  s.answersLocked = false;
  s.isFinalRound = false;
  s.answers = {};
  s.cheatSuggestions = {};
  s.timerEndsAt = null;
  s.lastRoundSummary = null;
  s.eliminatedInCurrentGradeNames = [];
  s.gradeSummary = null;

  s.playerStates = {};
  for (const p of adapter.players) {
    p.score = 0;
    s.playerStates[p.id] = {
      eliminated: false,
      cheatUsed: false,
      lastOutcome: null,
      lastPointsDelta: 0,
    };
  }

  adapter.phase = 'smarter_grade_intro';
  adapter.triggerCue('school_bell');
  adapter.broadcast();
}

function lockQuestionSubmissionWindow(adapter: Smarter5thSessionAdapter) {
  const s = adapter.smarter5th;
  if (!s || s.answersLocked) return;
  if (
    adapter.phase !== 'smarter_question' &&
    adapter.phase !== 'smarter_final_question'
  ) {
    return;
  }
  clearSmarter5thTimers(s);
  s.answersLocked = true;
  s.timerEndsAt = null;
  adapter.triggerCue('chime_think');
  adapter.broadcast();
}

function launchChosenCategoryQuestion(
  adapter: Smarter5thSessionAdapter,
  overrideTileId?: string
) {
  const s = adapter.smarter5th;
  if (!s) return false;
  if (
    adapter.phase !== 'smarter_category_vote' &&
    adapter.phase !== 'smarter_grade_intro' &&
    adapter.phase !== 'smarter_final_intro'
  ) {
    return false;
  }

  // If launched straight from intro without entering vote yet, generate 4 options first
  if (s.voteOptions.length === 0) {
    prepareCategoryVote(adapter);
    return true;
  }

  const chosen =
    (overrideTileId && s.voteOptions.find((o) => o.tileId === overrideTileId)) ||
    computeWinningVoteCandidate(s);

  if (!chosen) return false;

  clearSmarter5thTimers(s);
  s.winningVoteTileId = chosen.tileId;
  s.usedQuestionIds.add(chosen.sourceQuestionId);
  s.usedSubCatsInCurrentGrade.add(chosen.subCategory);
  s.activeQuestion = chosen;
  s.isFinalRound = chosen.grade === 6;
  s.answersLocked = false;
  s.answers = {};
  s.cheatSuggestions = {};
  s.lastRoundSummary = null;

  for (const p of adapter.players) {
    const ps = s.playerStates[p.id];
    if (ps) {
      ps.lastOutcome = ps.eliminated ? 'spectating' : 'pending';
      ps.lastPointsDelta = 0;
    }
  }

  const dur = s.isFinalRound
    ? Math.max(10, s.settings.finalTimerSec || 25)
    : Math.max(8, s.settings.answerTimerSec || 20);
  s.timerDurationSec = dur;
  s.timerEndsAt = Date.now() + dur * 1000;

  adapter.phase = s.isFinalRound ? 'smarter_final_question' : 'smarter_question';
  adapter.triggerCue(s.isFinalRound ? 'daily_double' : 'reveal');

  s.questionTimer = setTimeout(() => {
    lockQuestionSubmissionWindow(adapter);
  }, dur * 1000);

  adapter.broadcast();
  return true;
}

function revealActiveSmarterQuestion(adapter: Smarter5thSessionAdapter) {
  const s = adapter.smarter5th;
  if (!s) return;
  if (
    adapter.phase !== 'smarter_question' &&
    adapter.phase !== 'smarter_final_question'
  ) {
    return;
  }

  clearSmarter5thTimers(s);
  s.answersLocked = true;
  s.timerEndsAt = null;

  const q = s.activeQuestion;
  if (!q) return;

  let correctCount = 0;
  const eliminatedNames: string[] = [];

  for (const p of adapter.players) {
    const ps = s.playerStates[p.id] || {
      eliminated: false,
      cheatUsed: false,
      lastOutcome: null,
      lastPointsDelta: 0,
    };
    s.playerStates[p.id] = ps;

    if (ps.eliminated) {
      ps.lastOutcome = 'spectating';
      ps.lastPointsDelta = 0;
      continue;
    }

    const choice = s.answers[p.id];
    if (choice === q.correctIndex) {
      p.score += q.points;
      ps.lastOutcome = 'correct';
      ps.lastPointsDelta = q.points;
      correctCount += 1;
    } else if (s.isFinalRound) {
      // Grade 6 Final Round: wrong earns 0 bonus, keeps accumulated score
      ps.lastOutcome = choice === undefined ? 'timeout' : 'wrong';
      ps.lastPointsDelta = 0;
    } else {
      // Grades 1-5 Sudden Death: wrong or timeout eliminates player
      ps.eliminated = true;
      ps.lastOutcome = choice === undefined ? 'timeout' : 'wrong';
      ps.lastPointsDelta = 0;
      eliminatedNames.push(p.name);
      if (!s.eliminatedInCurrentGradeNames.includes(p.name)) {
        s.eliminatedInCurrentGradeNames.push(p.name);
      }
    }
  }

  s.questionsCompleted += 1;

  const remainingSurvivors = getActiveSurvivors(adapter);
  const allEliminated = !s.isFinalRound && remainingSurvivors.length === 0;

  s.lastRoundSummary = {
    correctCount,
    eliminatedNames,
    allEliminated,
  };

  if (s.isFinalRound) {
    adapter.phase = 'smarter_final_reveal';
    adapter.triggerCue(correctCount > 0 ? 'applause' : 'wrong', correctCount > 0);
  } else if (allEliminated && adapter.players.length > 0) {
    // Edge Case: all remaining active players eliminated simultaneously -> end game immediately
    adapter.phase = 'game_over';
    adapter.recordHistory();
    adapter.triggerCue('victory', true);
  } else {
    adapter.phase = 'smarter_reveal';
    adapter.triggerCue(correctCount > 0 ? 'correct' : 'wrong');
  }

  adapter.broadcast();
}

export function handleSmarter5thHostAction(
  adapter: Smarter5thSessionAdapter,
  type: string,
  msg: Record<string, unknown>
): boolean {
  const s = adapter.smarter5th;
  if (!s) return false;

  switch (type) {
    case 'host:smarter_present_categories': {
      if (
        adapter.phase === 'smarter_grade_intro' ||
        adapter.phase === 'smarter_final_intro' ||
        adapter.phase === 'smarter_reveal'
      ) {
        prepareCategoryVote(adapter);
      }
      return true;
    }

    case 'host:smarter_present_question':
    case 'host:smarter_pick_tile': {
      const tileId = msg.tileId ? String(msg.tileId) : undefined;
      return launchChosenCategoryQuestion(adapter, tileId);
    }

    case 'host:smarter_force_reveal': {
      revealActiveSmarterQuestion(adapter);
      return true;
    }

    case 'host:smarter_next_step': {
      if (
        adapter.phase === 'smarter_grade_intro' ||
        adapter.phase === 'smarter_final_intro'
      ) {
        prepareCategoryVote(adapter);
        return true;
      }

      if (adapter.phase === 'smarter_category_vote') {
        launchChosenCategoryQuestion(adapter);
        return true;
      }

      if (
        adapter.phase === 'smarter_question' ||
        adapter.phase === 'smarter_final_question'
      ) {
        revealActiveSmarterQuestion(adapter);
        return true;
      }

      if (adapter.phase === 'smarter_reveal') {
        const survivors = getActiveSurvivors(adapter);
        if (survivors.length === 0 && adapter.players.length > 0) {
          adapter.phase = 'game_over';
          adapter.recordHistory();
          adapter.triggerCue('victory', true);
          adapter.broadcast();
          return true;
        }

        if (s.questionNumberInGrade === 1) {
          // Proceed to Q2 of the same grade with 4 new random categories
          s.questionNumberInGrade = 2;
          prepareCategoryVote(adapter);
          return true;
        }

        // Grade finished (Q2 completed) -> Show Grade Survivors screen!
        s.activeQuestion = null;
        s.voteOptions = [];
        s.categoryVotes = {};
        s.answers = {};
        s.cheatSuggestions = {};
        s.gradeSummary = {
          grade: s.currentGrade,
          survivorNames: survivors.map((p) => p.name),
          eliminatedInGradeNames: [...s.eliminatedInCurrentGradeNames],
        };
        adapter.phase = 'smarter_grade_survivors';
        adapter.triggerCue('applause', true);
        adapter.broadcast();
        return true;
      }

      if (adapter.phase === 'smarter_grade_survivors') {
        s.gradeSummary = null;
        s.eliminatedInCurrentGradeNames = [];
        s.usedSubCatsInCurrentGrade.clear();
        s.questionNumberInGrade = 1;

        if (s.currentGrade < 5) {
          s.currentGrade = (s.currentGrade + 1) as 2 | 3 | 4 | 5;
          s.isFinalRound = false;
          adapter.phase = 'smarter_grade_intro';
          adapter.triggerCue('school_bell');
          adapter.broadcast();
          return true;
        }

        // After Grade 5 survivors -> 6th Grade Final Intro!
        s.currentGrade = 6;
        s.isFinalRound = true;
        adapter.phase = 'smarter_final_intro';
        adapter.triggerCue('daily_double');
        adapter.broadcast();
        return true;
      }

      if (adapter.phase === 'smarter_final_reveal') {
        adapter.phase = 'game_over';
        adapter.recordHistory();
        adapter.triggerCue('victory', true);
        adapter.broadcast();
        return true;
      }

      return true;
    }

    case 'host:smarter_update_settings': {
      const ansSec = Number(msg.answerTimerSec);
      const finSec = Number(msg.finalTimerSec);
      if (Number.isFinite(ansSec) && ansSec >= 8 && ansSec <= 90) {
        s.settings.answerTimerSec = Math.round(ansSec);
      }
      if (Number.isFinite(finSec) && finSec >= 10 && finSec <= 120) {
        s.settings.finalTimerSec = Math.round(finSec);
      }
      adapter.broadcast();
      return true;
    }

    default:
      return false;
  }
}

export function handleSmarter5thPlayerAction(
  adapter: Smarter5thSessionAdapter,
  player: LivePlayer,
  type: string,
  msg: Record<string, unknown>
): boolean {
  const s = adapter.smarter5th;
  if (!s) return false;
  ensureSmarter5thPlayerInit(adapter, player);
  const ps = s.playerStates[player.id];
  if (!ps) return false;

  if (type === 'player:smarter_vote_category') {
    if (adapter.phase !== 'smarter_category_vote' || ps.eliminated) return true;
    const tileId = String(msg.tileId || '');
    if (!s.voteOptions.some((o) => o.tileId === tileId)) return true;

    s.categoryVotes[player.id] = tileId;
    adapter.broadcast();
    return true;
  }

  if (type === 'player:smarter_use_cheat') {
    // Strictly only in Grades 1-5 question phase while open, NEVER in 6th Grade Final Round
    if (adapter.phase !== 'smarter_question' || s.isFinalRound || s.answersLocked) {
      return true;
    }
    if (ps.eliminated || ps.cheatUsed) return true;
    if (s.answers[player.id] !== undefined) return true;

    const q = s.activeQuestion;
    if (!q || q.grade === 6) return true;

    ps.cheatUsed = true;
    const isAccurate = Math.random() < 0.75;
    let optionIndex = q.correctIndex;
    if (!isAccurate) {
      const wrongIndices = [0, 1, 2, 3].filter((i) => i !== q.correctIndex);
      optionIndex = wrongIndices[Math.floor(Math.random() * wrongIndices.length)];
    }

    const classmateName =
      CLASSMATE_NAMES[Math.floor(Math.random() * CLASSMATE_NAMES.length)];

    s.cheatSuggestions[player.id] = {
      optionIndex,
      optionText: q.options[optionIndex],
      classmateName,
    };

    adapter.broadcast();
    return true;
  }

  if (type === 'player:smarter_submit_answer') {
    if (
      (adapter.phase !== 'smarter_question' &&
        adapter.phase !== 'smarter_final_question') ||
      s.answersLocked
    ) {
      return true;
    }
    if (ps.eliminated) return true;
    if (s.answers[player.id] !== undefined) return true;

    const optIdx = Number(msg.optionIndex);
    if (!Number.isInteger(optIdx) || optIdx < 0 || optIdx > 3) return true;

    s.answers[player.id] = optIdx;

    const survivors = getActiveSurvivors(adapter);
    const allSubmitted =
      survivors.length > 0 &&
      survivors.every((p) => s.answers[p.id] !== undefined);

    if (allSubmitted) {
      lockQuestionSubmissionWindow(adapter);
    } else {
      adapter.broadcast();
    }
    return true;
  }

  return false;
}

export function buildSmarter5thPublicView(
  adapter: Smarter5thSessionAdapter,
  viewerPlayerId?: string,
  isHostView = false
): Smarter5thLiveState | undefined {
  const s = adapter.smarter5th;
  if (!s) return undefined;

  const isRevealed =
    adapter.phase === 'smarter_reveal' ||
    adapter.phase === 'smarter_final_reveal' ||
    adapter.phase === 'game_over';

  const qRaw = s.activeQuestion;
  const showQuestionCard =
    qRaw &&
    (adapter.phase === 'smarter_question' ||
      adapter.phase === 'smarter_reveal' ||
      adapter.phase === 'smarter_final_question' ||
      adapter.phase === 'smarter_final_reveal' ||
      (adapter.phase === 'game_over' && s.lastRoundSummary?.allEliminated));

  const activeQuestion = showQuestionCard
    ? {
        tileId: qRaw.tileId,
        grade: qRaw.grade,
        points: qRaw.points,
        subjectGroup: qRaw.subjectGroup,
        subCategory: qRaw.subCategory,
        question: qRaw.question,
        options: qRaw.options,
        isFinalRound: qRaw.grade === 6,
        answersLocked: s.answersLocked,
        correctIndex: isRevealed ? qRaw.correctIndex : null,
        correctAnswer: isRevealed ? qRaw.correctAnswer : null,
        hostCorrectIndex: isHostView ? qRaw.correctIndex : null,
        hostCorrectAnswer: isHostView ? qRaw.correctAnswer : null,
      }
    : null;

  const voteOptions: Smarter5thVoteOptionView[] = s.voteOptions.map((opt) => {
    const voterNames: string[] = [];
    for (const [pid, votedId] of Object.entries(s.categoryVotes)) {
      if (votedId === opt.tileId) {
        const p = adapter.players.find((pl) => pl.id === pid);
        if (p) voterNames.push(p.name);
      }
    }
    return {
      tileId: opt.tileId,
      grade: opt.grade,
      points: opt.points,
      subjectGroup: opt.subjectGroup,
      subCategory: opt.subCategory,
      voteCount: voterNames.length,
      voterNames,
    };
  });

  const roster: Smarter5thPlayerRosterEntry[] = adapter.players.map((p) => {
    const ps = s.playerStates[p.id] || {
      eliminated: false,
      cheatUsed: false,
      lastOutcome: null,
      lastPointsDelta: 0,
    };
    return {
      playerId: p.id,
      playerName: p.name,
      score: p.score,
      eliminated: ps.eliminated,
      cheatUsed: ps.cheatUsed,
      hasAnsweredCurrent: s.answers[p.id] !== undefined,
      hasVotedCurrent: s.categoryVotes[p.id] !== undefined,
      lastOutcome: ps.lastOutcome,
      lastPointsDelta: ps.lastPointsDelta,
    };
  });

  // Sort roster: surviving players first by score desc, then dropped out by score desc
  roster.sort((a, b) => {
    if (a.eliminated !== b.eliminated) return a.eliminated ? 1 : -1;
    if (b.score !== a.score) return b.score - a.score;
    return a.playerName.localeCompare(b.playerName);
  });

  const survivors = getActiveSurvivors(adapter);
  const answeredCount = survivors.filter(
    (p) => s.answers[p.id] !== undefined
  ).length;
  const totalVotesCast = survivors.filter(
    (p) => s.categoryVotes[p.id] !== undefined
  ).length;

  const viewerState = viewerPlayerId ? s.playerStates[viewerPlayerId] : undefined;

  return {
    pack: resolveSmarter5thPack(s.settings.pack),
    settings: s.settings,
    currentGrade: s.currentGrade,
    questionNumberInGrade: s.questionNumberInGrade,
    totalQuestionsInGrade: s.currentGrade === 6 ? 1 : 2,
    questionsCompleted: s.questionsCompleted,
    totalBoardQuestions: 11,
    voteOptions,
    totalVotesCast,
    winningVoteTileId: s.winningVoteTileId,
    activeQuestion,
    timerEndsAt: s.timerEndsAt,
    timerDurationSec: s.timerDurationSec,
    answeredCount,
    activeSurvivorCount: survivors.length,
    roster,
    lastRoundSummary: s.lastRoundSummary,
    gradeSummary: s.gradeSummary,
    myEliminated: viewerState ? viewerState.eliminated : false,
    myCheatUsed: viewerState ? viewerState.cheatUsed : false,
    myCheatSuggestion:
      viewerPlayerId && s.cheatSuggestions[viewerPlayerId]
        ? s.cheatSuggestions[viewerPlayerId]
        : null,
    mySelectedOption:
      viewerPlayerId && s.answers[viewerPlayerId] !== undefined
        ? s.answers[viewerPlayerId]
        : null,
    myVotedTileId:
      viewerPlayerId && s.categoryVotes[viewerPlayerId]
        ? s.categoryVotes[viewerPlayerId]
        : null,
  };
}
