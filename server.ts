import 'dotenv/config';
import fs from 'fs';
import http from 'http';
import path from 'path';
import crypto from 'crypto';
import express from 'express';
import cors from 'cors';
import { WebSocketServer, WebSocket } from 'ws';
import type {
  BingoClosenessRank,
  BingoPattern,
  BingoPlayerCardState,
  BingoRoundConfig,
  BingoSettings,
  BingoWinnerInfo,
  FastMoneyEntry,
  FloorCategory,
  FloorCategoryType,
  FloorItem,
  GameMode,
  GameTemplate,
  JeopardyClue,
  LivePlayer,
  LiveSessionState,
  SoundEffectName,
} from './src/types.ts';
import {
  BINGO_VARIANTS,
  evaluateBingoCard,
  generateBingoCardFromCode,
  generateRandomBingoCode,
  getBallLabel,
  normalizeCardCode,
} from './src/utils/bingo.ts';
import {
  appendHistory,
  clearHistory,
  createGame,
  deleteGame,
  duplicateGame,
  getAdminPincode,
  getStoredGameById,
  listGames,
  listHistory,
  sanitizeGameForClient,
  updateGame,
  verifyGameLockPin,
} from './server/store.ts';
import {
  generateFamilyFeudGame,
  generateJeopardyGame,
  generateMillionaireGame,
  generateTheFloorGame,
  generateTheFloorSingleCategory,
} from './server/gemini.ts';
import { handleFloorPhotoRequest } from './server/floorPhotoService.ts';
import {
  buildDondPublicView,
  clearDondTimers,
  createDondRuntime,
  ensureDondPlayerInit,
  handleDondHostAction,
  handleDondPlayerAction,
  startDondGame,
  type DondSessionAdapter,
  type InternalDondRuntime,
} from './server/dondEngine.ts';
import {
  buildSmarter5thPublicView,
  clearSmarter5thTimers,
  createSmarter5thRuntime,
  ensureSmarter5thPlayerInit,
  handleSmarter5thHostAction,
  handleSmarter5thPlayerAction,
  startSmarter5thGame,
  type InternalSmarter5thRuntime,
  type Smarter5thSessionAdapter,
} from './server/smarter5thEngine.ts';
import {
  buildMafiaPublicView,
  clearMafiaTimers,
  createMafiaRuntime,
  ensureMafiaPlayerInit,
  handleMafiaHostAction,
  handleMafiaPlayerAction,
  startMafiaGame,
  type InternalMafiaRuntime,
  type MafiaSessionAdapter,
} from './server/mafiaEngine.ts';
import {
  buildScattergoriesPublicView,
  clearScattergoriesTimers,
  createScattergoriesRuntime,
  ensureScattergoriesPlayerInit,
  handleScattergoriesHostAction,
  handleScattergoriesPlayerAction,
  startScattergoriesGame,
  type InternalScattergoriesRuntime,
  type ScattergoriesSessionAdapter,
} from './server/scattergoriesEngine.ts';

interface InternalClueRecord extends JeopardyClue {
  categoryId: string;
  categoryTitle: string;
  revealed: boolean;
}

interface InternalJeopardyRuntime {
  game: NonNullable<GameTemplate['jeopardy']>;
  clueMap: Map<string, InternalClueRecord>;
  revealedClueIds: Set<string>;
  activeClueId: string | null;
  answerRevealed: boolean;
  buzzerOpen: boolean;
  activeRespondentId: string | null;
  attemptedPlayerIds: Set<string>;
  stealWindowOpen: boolean;
  stealsRemaining: number;
  wagerAmount: number;
  timerEndsAt: number | null;
  timerDurationSec: number;
  lastOutcome: {
    correct: boolean;
    playerName: string;
    delta: number;
    timestamp: number;
  } | null;
}

interface InternalFeudRuntime {
  game: NonNullable<GameTemplate['familyFeud']>;
  currentRoundIndex: number;
  revealedTileIds: Set<string>;
  potScore: number;
  strikes: number;
  strikeFlashNonce: number;
  controllingTeam: 'A' | 'B' | null;
  faceOffBuzzerOpen: boolean;
  faceOffWinnerId: string | null;
  faceOffWinnerTeam: 'A' | 'B' | null;
  faceOffParticipants: { A: string | null; B: string | null };
  faceOffStage: 'waiting_buzz' | 'second_chance' | 'resolved';
  faceOffAttempts: {
    team: 'A' | 'B';
    playerId: string;
    playerName: string;
    tileIndex: number | null;
    points: number;
  }[];
  faceOffActiveTeam: 'A' | 'B' | null;
  stealAttempted: boolean;
  roundWinnerTeam: 'A' | 'B' | null;
  timerEndsAt: number | null;
  timerDurationSec: number;
  fastMoney?: {
    phase: 'voting' | 'p1_playing' | 'p2_playing' | 'host_reveal' | 'complete';
    qualifyingTeam: 'A' | 'B';
    candidateVotes: Record<string, string>;
    player1Id: string | null;
    player2Id: string | null;
    activePlayerSlot: 1 | 2;
    player1Name: string;
    player2Name: string;
    hidePlayer1FromProjector: boolean;
    timerRunning: boolean;
    timerRemainingMs: number;
    timerEndsAt: number | null;
    timerDurationSec: number;
    activePromptIndex: number;
    passedPromptIndices: number[];
    completedPromptIndices: number[];
    revealCursor: number;
    entries: FastMoneyEntry[];
    bonusAwarded: boolean;
  };
}

interface InternalMillionaireRuntime {
  game: NonNullable<GameTemplate['millionaire']>;
  currentQuestionIndex: number;
  hotSeatPlayerId: string | null;
  fastestFingerOpen: boolean;
  fastestFingerWinnerId: string | null;
  eliminatedIndices: number[];
  lockedOptionIndex: number | null;
  resultRevealed: boolean;
  outcome: 'none' | 'correct' | 'wrong' | 'walked_away' | 'millionaire';
  currentWinnings: number;
  lifelines: {
    fiftyFiftyUsed: boolean;
    phoneFriendUsed: boolean;
    askAudienceUsed: boolean;
  };
  audiencePoll: {
    open: boolean;
    votes: [number, number, number, number];
    votedPlayerIds: Set<string>;
    endsAt: number | null;
  } | null;
  phoneFriendEndsAt: number | null;
  questionTimerEndsAt: number | null;
  completedRuns: {
    playerId: string;
    playerName: string;
    winnings: number;
    reachedQuestion: number;
    outcome: 'walked_away' | 'wrong' | 'millionaire';
  }[];
}

interface InternalFloorCategoryState extends FloorCategory {
  ownerPlayerId: string | null;
  ownerName: string | null;
  conquered: boolean;
}

interface InternalFloorActiveDuel {
  categoryId: string;
  categoryTitle: string;
  categoryType: FloorCategoryType;
  playerAId: string;
  playerAName: string;
  playerBId: string;
  playerBName: string;
  activeTurn: 'A' | 'B';
  clockAMs: number;
  clockBMs: number;
  startingClockSec: number;
  lastTickAt: number;
  paused: boolean;
  itemsQueue: FloorItem[];
  itemCursor: number;
  lastResolved: {
    text: string;
    action: 'correct' | 'pass';
    timestamp: number;
  } | null;
  lastPenaltyNonce: number;
  lastPenaltyTurn: 'A' | 'B' | null;
  solvedA: number;
  solvedB: number;
  passesA: number;
  passesB: number;
  winnerSide: 'A' | 'B' | null;
  winnerName: string | null;
  loserName: string | null;
}

interface InternalFloorRuntime {
  game: NonNullable<GameTemplate['theFloor']>;
  categories: InternalFloorCategoryState[];
  activeDuel: InternalFloorActiveDuel | null;
  challengerBuzzOpen: boolean;
  challengerBuzzWinner: { id: string; name: string } | null;
  completedDuels: {
    categoryTitle: string;
    winnerName: string;
    loserName: string;
    prize: number;
    timeRemainingSec: number;
  }[];
  tickCount: number;
}

interface InternalBingoPlayerCard {
  playerId: string;
  playerName: string;
  code: string;
  signature: string;
  gridSize: 3 | 5;
  headers: string[];
  cells: (number | null)[];
  markedIndices: Set<number>;
  falseClaimsCount: number;
}

interface InternalBingoRuntime {
  game: NonNullable<GameTemplate['bingo']>;
  currentRoundIndex: number;
  drawnNumbers: number[];
  remainingPool: number[];
  latestBall: {
    number: number;
    label: string;
    spinNonce: number;
    isGolden: boolean;
  } | null;
  goldenNumbers: number[];
  autoDrawActive: boolean;
  autoDrawTimer?: NodeJS.Timeout;
  playerCards: Map<string, InternalBingoPlayerCard>;
  lastWinner: BingoWinnerInfo | null;
  falseBingoAlert: {
    nonce: number;
    playerId: string;
    playerName: string;
    lostNumber: number | null;
    replacedWithNumber: number | null;
  } | null;
  roundWinners: BingoWinnerInfo[];
}

interface InternalSession {
  pin: string;
  hostToken: string;
  gameId: string;
  gameTitle: string;
  mode: GameMode;
  phase: LiveSessionState['phase'];
  players: LivePlayer[];
  teamNames: { A: string; B: string };
  teamScores: { A: number; B: number };
  jeopardy?: InternalJeopardyRuntime;
  familyFeud?: InternalFeudRuntime;
  millionaire?: InternalMillionaireRuntime;
  theFloor?: InternalFloorRuntime;
  bingo?: InternalBingoRuntime;
  dealOrNoDeal?: InternalDondRuntime;
  smarter5th?: InternalSmarter5thRuntime;
  mafiaWerewolf?: InternalMafiaRuntime;
  scattergories?: InternalScattergoriesRuntime;
  howToPlaySync: {
    open: boolean;
    playing: boolean;
    slideIndex: number;
  };
  soundCue?: {
    nonce: number;
    effect: SoundEffectName;
  };
  confettiNonce: number;
  historyRecorded: boolean;
  sessionClosed: boolean;
  createdAt: number;
  timerHandle?: NodeJS.Timeout;
  floorTickInterval?: NodeJS.Timeout;
}

interface ClientConn {
  ws: WebSocket;
  pin: string;
  role: 'host' | 'projector' | 'player';
  playerId?: string;
}

const sessions = new Map<string, InternalSession>();
const sessionClients = new Map<string, Set<ClientConn>>();

function generatePin(): string {
  for (let i = 0; i < 30; i++) {
    const pin = String(Math.floor(100000 + Math.random() * 900000));
    if (!sessions.has(pin)) return pin;
  }
  return String(Math.floor(100000 + Math.random() * 900000));
}

function triggerCue(session: InternalSession, effect: SoundEffectName, withConfetti = false) {
  const prevNonce = session.soundCue?.nonce || 0;
  session.soundCue = { nonce: prevNonce + 1, effect };
  if (withConfetti) {
    session.confettiNonce += 1;
  }
}

function clearSessionTimer(session: InternalSession) {
  if (session.timerHandle) {
    clearTimeout(session.timerHandle);
    session.timerHandle = undefined;
  }
  if (session.floorTickInterval) {
    clearInterval(session.floorTickInterval);
    session.floorTickInterval = undefined;
  }
  if (session.bingo?.autoDrawTimer) {
    clearInterval(session.bingo.autoDrawTimer);
    session.bingo.autoDrawTimer = undefined;
  }
  clearDondTimers(session.dealOrNoDeal);
  clearSmarter5thTimers(session.smarter5th);
  clearMafiaTimers(session.mafiaWerewolf);
  clearScattergoriesTimers(session.scattergories);
}

function makeDondAdapter(session: InternalSession): DondSessionAdapter {
  return {
    pin: session.pin,
    get phase() {
      return session.phase;
    },
    set phase(next) {
      session.phase = next;
    },
    players: session.players,
    get dealOrNoDeal() {
      return session.dealOrNoDeal;
    },
    set dealOrNoDeal(next) {
      session.dealOrNoDeal = next;
    },
    triggerCue: (effect, withConfetti = false) => triggerCue(session, effect, withConfetti),
    broadcast: () => broadcastSession(session),
    sendToPlayer: (pid, payload) => sendToPlayer(session, pid, payload),
    recordHistory: () => recordMatchToHistory(session),
  };
}

function makeSmarter5thAdapter(session: InternalSession): Smarter5thSessionAdapter {
  return {
    pin: session.pin,
    get phase() {
      return session.phase;
    },
    set phase(next) {
      session.phase = next;
    },
    players: session.players,
    get smarter5th() {
      return session.smarter5th;
    },
    set smarter5th(next) {
      session.smarter5th = next;
    },
    triggerCue: (effect, withConfetti = false) => triggerCue(session, effect, withConfetti),
    broadcast: () => broadcastSession(session),
    sendToPlayer: (pid, payload) => sendToPlayer(session, pid, payload),
    recordHistory: () => recordMatchToHistory(session),
  };
}

function makeMafiaAdapter(session: InternalSession): MafiaSessionAdapter {
  return {
    pin: session.pin,
    get phase() {
      return session.phase;
    },
    set phase(next) {
      session.phase = next;
    },
    players: session.players,
    get mafiaWerewolf() {
      return session.mafiaWerewolf;
    },
    set mafiaWerewolf(next) {
      session.mafiaWerewolf = next;
    },
    triggerCue: (effect, withConfetti = false) => triggerCue(session, effect, withConfetti),
    broadcast: () => broadcastSession(session),
    sendToPlayer: (pid, payload) => sendToPlayer(session, pid, payload),
    recordHistory: () => recordMatchToHistory(session),
  };
}

function makeScattergoriesAdapter(session: InternalSession): ScattergoriesSessionAdapter {
  return {
    pin: session.pin,
    get phase() {
      return session.phase;
    },
    set phase(next) {
      session.phase = next;
    },
    players: session.players,
    get scattergories() {
      return session.scattergories;
    },
    set scattergories(next) {
      session.scattergories = next;
    },
    triggerCue: (effect, withConfetti = false) => triggerCue(session, effect, withConfetti),
    broadcast: () => broadcastSession(session),
    recordHistory: () => recordMatchToHistory(session),
  };
}

function scheduleSessionTimer(session: InternalSession, durationSec: number, onExpire: () => void) {
  clearSessionTimer(session);
  if (durationSec <= 0) return;
  session.timerHandle = setTimeout(() => {
    session.timerHandle = undefined;
    onExpire();
  }, durationSec * 1000);
}

function buildPublicView(
  session: InternalSession,
  isHost: boolean,
  viewerPlayerId?: string
): LiveSessionState {
  let jeopardyView: LiveSessionState['jeopardy'];
  if (session.jeopardy) {
    const j = session.jeopardy;
    const activeRec = j.activeClueId ? j.clueMap.get(j.activeClueId) : undefined;
    jeopardyView = {
      categories: j.game.categories.map((cat) => ({
        id: cat.id,
        title: cat.title,
        clues: cat.clues.map((c) => ({
          id: c.id,
          value: c.value,
          revealed: j.revealedClueIds.has(c.id),
          questionType: c.questionType,
        })),
      })),
      settings: j.game.settings,
      activeClue: activeRec
        ? {
            categoryId: activeRec.categoryId,
            categoryTitle: activeRec.categoryTitle,
            clueId: activeRec.id,
            value: activeRec.value,
            questionType: activeRec.questionType,
            clue: activeRec.clue,
            options: activeRec.options,
            isDailyDouble: Boolean(activeRec.isDailyDouble),
            answer: isHost || j.answerRevealed ? activeRec.answer : null,
            answerRevealed: j.answerRevealed,
          }
        : null,
      buzzerOpen: j.buzzerOpen,
      activeRespondentId: j.activeRespondentId,
      attemptedPlayerIds: Array.from(j.attemptedPlayerIds),
      stealWindowOpen: j.stealWindowOpen,
      stealsRemaining: j.stealsRemaining,
      wagerAmount: j.wagerAmount,
      timerEndsAt: j.timerEndsAt,
      timerDurationSec: j.timerDurationSec,
      lastOutcome: j.lastOutcome,
    };
  }

  let feudView: LiveSessionState['familyFeud'];
  if (session.familyFeud) {
    const ff = session.familyFeud;
    const round = ff.game.rounds[ff.currentRoundIndex];
    const fm = ff.fastMoney;
    const isPlayingFastMoney =
      fm && (fm.phase === 'p1_playing' || fm.phase === 'p2_playing');
    const totalFastMoney =
      fm && !isPlayingFastMoney
        ? fm.entries.reduce(
            (acc, e) =>
              acc + (e.revealed1 ? e.points1 : 0) + (e.revealed2 ? e.points2 : 0),
            0
          )
        : 0;

    feudView = {
      currentRoundIndex: ff.currentRoundIndex,
      totalRounds: ff.game.rounds.length,
      roundPrompt: round ? round.prompt : 'Fast Money Bonus Round',
      multiplier: round ? round.multiplier : 1,
      tiles: round
        ? round.answers.map((ans, idx) => {
            const revealed = ff.revealedTileIds.has(ans.id);
            return {
              id: ans.id,
              index: idx + 1,
              revealed,
              text: isHost || revealed ? ans.text : null,
              points: isHost || revealed ? ans.points : null,
            };
          })
        : [],
      potScore: ff.potScore,
      strikes: ff.strikes,
      strikeFlashNonce: ff.strikeFlashNonce,
      controllingTeam: ff.controllingTeam,
      faceOffBuzzerOpen: ff.faceOffBuzzerOpen,
      faceOffWinnerId: ff.faceOffWinnerId,
      faceOffWinnerTeam: ff.faceOffWinnerTeam,
      faceOffParticipants: ff.faceOffParticipants,
      faceOffStage: ff.faceOffStage,
      faceOffAttempts: ff.faceOffAttempts,
      faceOffActiveTeam: ff.faceOffActiveTeam,
      stealAttempted: ff.stealAttempted,
      roundWinnerTeam: ff.roundWinnerTeam,
      timerEndsAt: ff.timerEndsAt,
      timerDurationSec: ff.timerDurationSec,
      settings: ff.game.settings,
      fastMoney: fm
        ? {
            phase: fm.phase,
            qualifyingTeam: fm.qualifyingTeam,
            candidateVotes: fm.candidateVotes,
            player1Id: fm.player1Id,
            player2Id: fm.player2Id,
            activePlayerSlot: fm.activePlayerSlot,
            player1Name: fm.player1Name,
            player2Name: fm.player2Name,
            hidePlayer1FromProjector: fm.hidePlayer1FromProjector,
            timerRunning: fm.timerRunning,
            timerEndsAt: fm.timerEndsAt,
            timerDurationSec: fm.timerDurationSec,
            activePromptIndex: fm.activePromptIndex,
            passedPromptIndices: fm.passedPromptIndices,
            completedPromptIndices: fm.completedPromptIndices,
            revealCursor: fm.revealCursor,
            entries: fm.entries.map((e) => {
              if (isPlayingFastMoney) {
                return {
                  ...e,
                  answer1: '',
                  points1: 0,
                  revealed1: false,
                  answer2: '',
                  points2: 0,
                  revealed2: false,
                };
              }
              if (isHost) return e;
              const hideP1 = fm.hidePlayer1FromProjector;
              return {
                ...e,
                answer1: hideP1 ? '' : e.revealed1 ? e.answer1 : '',
                points1: hideP1 ? 0 : e.revealed1 ? e.points1 : 0,
                revealed1: hideP1 ? false : e.revealed1,
                answer2: e.revealed2 ? e.answer2 : '',
                points2: e.revealed2 ? e.points2 : 0,
              };
            }),
            totalScore: totalFastMoney,
            bonusAwarded: fm.bonusAwarded,
            topAnswersByPrompt: isHost
              ? ff.game.fastMoneyPrompts.map((p) => p.topAnswers)
              : undefined,
          }
        : undefined,
    };
  }

  let millionaireView: LiveSessionState['millionaire'];
  if (session.millionaire) {
    const m = session.millionaire;
    const q = m.game.questions[m.currentQuestionIndex] || null;
    const ladder = m.game.settings.ladder;
    const safeIndices = m.game.settings.safeHavenIndices;
    // Highest safe haven passed (before currentQuestionIndex, or including if current question was already won)
    const clearedQuestionsCount =
      m.outcome === 'correct' || m.outcome === 'millionaire'
        ? m.currentQuestionIndex + 1
        : m.currentQuestionIndex;
    let guaranteed = 0;
    for (const sIdx of safeIndices) {
      if (clearedQuestionsCount > sIdx && ladder[sIdx] !== undefined) {
        guaranteed = Math.max(guaranteed, ladder[sIdx]);
      }
    }

    millionaireView = {
      currentQuestionIndex: m.currentQuestionIndex,
      totalQuestions: m.game.questions.length,
      ladder,
      safeHavenIndices: safeIndices,
      hotSeatPlayerId: m.hotSeatPlayerId,
      fastestFingerOpen: m.fastestFingerOpen,
      fastestFingerWinnerId: m.fastestFingerWinnerId,
      activeQuestion: q
        ? {
            id: q.id,
            question: q.question,
            options: q.options,
            eliminatedIndices: m.eliminatedIndices,
            correctIndex: isHost || m.resultRevealed ? q.correctIndex : null,
            explanation: isHost || m.resultRevealed ? q.explanation || null : null,
          }
        : null,
      lockedOptionIndex: m.lockedOptionIndex,
      resultRevealed: m.resultRevealed,
      outcome: m.outcome,
      currentWinnings: m.currentWinnings,
      guaranteedWinnings: guaranteed,
      lifelines: m.lifelines,
      audiencePoll: m.audiencePoll
        ? {
            open: m.audiencePoll.open,
            votes: m.audiencePoll.votes,
            votedPlayerIds: Array.from(m.audiencePoll.votedPlayerIds),
            endsAt: m.audiencePoll.endsAt,
          }
        : null,
      phoneFriendEndsAt: m.phoneFriendEndsAt,
      questionTimerEndsAt: m.questionTimerEndsAt,
      settings: m.game.settings,
      completedRuns: m.completedRuns,
    };
  }

  let floorView: LiveSessionState['theFloor'];
  if (session.theFloor) {
    const fl = session.theFloor;
    const duel = fl.activeDuel;
    const currentRaw =
      duel && duel.itemsQueue.length > 0
        ? duel.itemsQueue[duel.itemCursor % duel.itemsQueue.length]
        : null;

    floorView = {
      categories: fl.categories.map((cat) => ({
        id: cat.id,
        title: cat.title,
        categoryType: cat.categoryType,
        itemCount: cat.items.length,
        ownerPlayerId: cat.ownerPlayerId,
        ownerName: cat.ownerName,
        conquered: cat.conquered,
      })),
      settings: fl.game.settings,
      activeDuel: duel
        ? {
            categoryId: duel.categoryId,
            categoryTitle: duel.categoryTitle,
            categoryType: duel.categoryType,
            playerAId: duel.playerAId,
            playerAName: duel.playerAName,
            playerBId: duel.playerBId,
            playerBName: duel.playerBName,
            activeTurn: duel.activeTurn,
            clockAMs: duel.clockAMs,
            clockBMs: duel.clockBMs,
            startingClockSec: duel.startingClockSec,
            paused: duel.paused,
            currentItem: currentRaw
              ? {
                  id: currentRaw.id,
                  promptType: currentRaw.promptType,
                  visualCode: currentRaw.visualCode,
                  imageUrl: currentRaw.imageUrl,
                  prompt: currentRaw.prompt,
                  hint: currentRaw.hint,
                  answer: isHost ? currentRaw.answer : null,
                }
              : null,
            lastResolved: duel.lastResolved,
            lastPenaltyNonce: duel.lastPenaltyNonce,
            lastPenaltyTurn: duel.lastPenaltyTurn,
            solvedA: duel.solvedA,
            solvedB: duel.solvedB,
            passesA: duel.passesA,
            passesB: duel.passesB,
            winnerSide: duel.winnerSide,
            winnerName: duel.winnerName,
            loserName: duel.loserName,
          }
        : null,
      challengerBuzzOpen: fl.challengerBuzzOpen,
      challengerBuzzWinner: fl.challengerBuzzWinner,
      completedDuels: fl.completedDuels,
    };
  }

  let bingoView: LiveSessionState['bingo'];
  if (session.bingo) {
    const b = session.bingo;
    const settings = b.game.settings;
    const variantMeta = BINGO_VARIANTS[settings.variant];
    const roundCfg =
      settings.rounds[b.currentRoundIndex] ||
      settings.rounds[0] || { roundNumber: 1, pattern: 'any_line' as BingoPattern, prize: 2000 };
    const drawnSet = new Set(b.drawnNumbers);

    const playerCardsOut: Record<string, BingoPlayerCardState> = {};
    const rankings: BingoClosenessRank[] = [];

    for (const p of session.players) {
      const card = b.playerCards.get(p.id);
      if (!card) continue;
      const evalRes = evaluateBingoCard(
        card.cells,
        card.gridSize,
        drawnSet,
        card.markedIndices,
        roundCfg.pattern
      );
      const isWinner =
        Boolean(b.lastWinner) &&
        b.lastWinner!.roundNumber === b.currentRoundIndex + 1 &&
        b.lastWinner!.playerId === p.id;

      playerCardsOut[p.id] = {
        playerId: p.id,
        playerName: p.name,
        code: card.code,
        gridSize: card.gridSize,
        headers: card.headers,
        cells: card.cells,
        markedIndices: Array.from(card.markedIndices),
        remainingToBingo: isWinner ? 0 : evalRes.remainingToBingo,
        matchedCount: evalRes.matchedCount,
        falseClaimsCount: card.falseClaimsCount,
      };

      rankings.push({
        rank: 0,
        playerId: p.id,
        playerName: p.name,
        remainingToBingo: isWinner ? 0 : evalRes.remainingToBingo,
        matchedCount: evalRes.matchedCount,
        score: p.score,
        cardCode: card.code,
        isWinner,
      });
    }

    rankings.sort((x, y) => {
      if (x.isWinner !== y.isWinner) return x.isWinner ? -1 : 1;
      if (x.remainingToBingo !== y.remainingToBingo) {
        return x.remainingToBingo - y.remainingToBingo;
      }
      if (x.matchedCount !== y.matchedCount) return y.matchedCount - x.matchedCount;
      if (x.score !== y.score) return y.score - x.score;
      return x.playerName.localeCompare(y.playerName);
    });
    rankings.forEach((r, idx) => {
      r.rank = idx + 1;
    });

    bingoView = {
      variant: settings.variant,
      settings,
      currentRoundIndex: b.currentRoundIndex,
      totalRounds: settings.rounds.length,
      currentPattern: roundCfg.pattern,
      currentPrize: roundCfg.prize,
      maxNumber: variantMeta.maxNumber,
      gridSize: variantMeta.gridSize,
      headers: variantMeta.headers,
      drawnNumbers: b.drawnNumbers,
      latestBall: b.latestBall,
      goldenNumbers: b.goldenNumbers,
      autoDrawActive: b.autoDrawActive,
      autoDrawSec: settings.autoDrawSec,
      cardsLocked: session.phase === 'bingo_playing',
      playerCards: playerCardsOut,
      lastWinner: b.lastWinner,
      falseBingoAlert: b.falseBingoAlert,
      closenessRankings: rankings,
      roundWinners: b.roundWinners,
    };
  }

  const dondView = session.dealOrNoDeal
    ? buildDondPublicView(makeDondAdapter(session), viewerPlayerId)
    : undefined;

  const smarter5thView = session.smarter5th
    ? buildSmarter5thPublicView(makeSmarter5thAdapter(session), viewerPlayerId, isHost)
    : undefined;

  const mafiaWerewolfView = session.mafiaWerewolf
    ? buildMafiaPublicView(makeMafiaAdapter(session), viewerPlayerId, isHost)
    : undefined;

  const scattergoriesView = session.scattergories
    ? buildScattergoriesPublicView(makeScattergoriesAdapter(session), viewerPlayerId, isHost)
    : undefined;

  return {
    pin: session.pin,
    gameId: session.gameId,
    gameTitle: session.gameTitle,
    mode: session.mode,
    phase: session.phase,
    players: session.players,
    teamNames: session.teamNames,
    teamScores: session.teamScores,
    jeopardy: jeopardyView,
    familyFeud: feudView,
    millionaire: millionaireView,
    theFloor: floorView,
    bingo: bingoView,
    dealOrNoDeal: dondView,
    smarter5th: smarter5thView,
    mafiaWerewolf: mafiaWerewolfView,
    scattergories: scattergoriesView,
    howToPlaySync: session.howToPlaySync,
    soundCue: session.soundCue,
    confettiNonce: session.confettiNonce,
    sessionClosed: session.sessionClosed,
    createdAt: session.createdAt,
  };
}

function broadcastSession(session: InternalSession) {
  const conns = sessionClients.get(session.pin);
  if (!conns) return;
  const hostPayload = JSON.stringify({
    type: 'session_state',
    state: buildPublicView(session, true),
  });
  const hasPerPlayerState =
    session.mode === 'deal_or_no_deal' ||
    session.mode === 'smarter_5th_grader' ||
    session.mode === 'mafia_werewolf' ||
    session.mode === 'scattergories';
  const publicPayload = hasPerPlayerState
    ? null
    : JSON.stringify({
        type: 'session_state',
        state: buildPublicView(session, false),
      });

  for (const c of conns) {
    if (c.ws.readyState !== WebSocket.OPEN) continue;
    if (c.role === 'host') {
      c.ws.send(hostPayload);
    } else if (hasPerPlayerState) {
      c.ws.send(
        JSON.stringify({
          type: 'session_state',
          state: buildPublicView(session, false, c.playerId),
        })
      );
    } else if (publicPayload) {
      c.ws.send(publicPayload);
    }
  }
}

function recordMatchToHistory(session: InternalSession) {
  if (session.historyRecorded) return;
  session.historyRecorded = true;

  if (session.mode === 'family_feud') {
    const scoreA = session.teamScores.A;
    const scoreB = session.teamScores.B;
    const teamStandings = [
      { rank: 1, name: session.teamNames.A, team: 'A', score: scoreA },
      { rank: 2, name: session.teamNames.B, team: 'B', score: scoreB },
    ].sort((a, b) => b.score - a.score);
    teamStandings.forEach((s, i) => {
      s.rank = i + 1;
    });
    const playerStandings = [...session.players]
      .sort((a, b) => b.score - a.score)
      .map((p, i) => ({
        rank: i + 1,
        name: p.name,
        team: p.team ? session.teamNames[p.team] : 'Unassigned',
        score: session.teamScores[p.team || 'A'] ?? p.score,
      }));
    const winner = teamStandings[0];
    appendHistory({
      id: `hist_${Date.now().toString(36)}`,
      pin: session.pin,
      gameTitle: session.gameTitle,
      mode: session.mode,
      completedAt: new Date().toISOString(),
      winnerName: winner ? winner.name : session.teamNames.A,
      winnerScore: winner ? winner.score : 0,
      standings: teamStandings.concat(
        playerStandings.length > 0 ? [] : []
      ),
    });
  } else {
    const sorted = [...session.players].sort((a, b) => b.score - a.score);
    const standings = sorted.map((p, idx) => ({
      rank: idx + 1,
      name: p.name,
      score: p.score,
    }));
    const winner = standings[0];
    appendHistory({
      id: `hist_${Date.now().toString(36)}`,
      pin: session.pin,
      gameTitle: session.gameTitle,
      mode: session.mode,
      completedAt: new Date().toISOString(),
      winnerName: winner ? winner.name : 'No Contestants',
      winnerScore: winner ? winner.score : 0,
      standings,
    });
  }
}

function initSessionFromGame(game: GameTemplate): InternalSession {
  const pin = generatePin();
  const hostToken = crypto.randomBytes(16).toString('hex');

  const session: InternalSession = {
    pin,
    hostToken,
    gameId: game.id,
    gameTitle: game.title,
    mode: game.mode,
    phase: 'lobby',
    players: [],
    teamNames: {
      A: game.familyFeud?.settings.defaultTeamAName || 'Team Agila',
      B: game.familyFeud?.settings.defaultTeamBName || 'Team Bayani',
    },
    teamScores: { A: 0, B: 0 },
    howToPlaySync: { open: false, playing: false, slideIndex: 0 },
    confettiNonce: 0,
    historyRecorded: false,
    sessionClosed: false,
    createdAt: Date.now(),
  };

  if (game.mode === 'jeopardy' && game.jeopardy) {
    const clueMap = new Map<string, InternalClueRecord>();
    for (const cat of game.jeopardy.categories) {
      for (const cl of cat.clues) {
        clueMap.set(cl.id, {
          ...cl,
          categoryId: cat.id,
          categoryTitle: cat.title,
          revealed: false,
        });
      }
    }
    session.jeopardy = {
      game: JSON.parse(JSON.stringify(game.jeopardy)),
      clueMap,
      revealedClueIds: new Set<string>(),
      activeClueId: null,
      answerRevealed: false,
      buzzerOpen: false,
      activeRespondentId: null,
      attemptedPlayerIds: new Set<string>(),
      stealWindowOpen: false,
      stealsRemaining: game.jeopardy.settings.maxStealsPerQuestion,
      wagerAmount: 0,
      timerEndsAt: null,
      timerDurationSec: 0,
      lastOutcome: null,
    };
  }

  if (game.mode === 'family_feud' && game.familyFeud) {
    const ffGame = JSON.parse(JSON.stringify(game.familyFeud)) as NonNullable<GameTemplate['familyFeud']>;
    session.familyFeud = {
      game: ffGame,
      currentRoundIndex: 0,
      revealedTileIds: new Set<string>(),
      potScore: 0,
      strikes: 0,
      strikeFlashNonce: 0,
      controllingTeam: null,
      faceOffBuzzerOpen: false,
      faceOffWinnerId: null,
      faceOffWinnerTeam: null,
      faceOffParticipants: { A: null, B: null },
      faceOffStage: 'waiting_buzz',
      faceOffAttempts: [],
      faceOffActiveTeam: null,
      stealAttempted: false,
      roundWinnerTeam: null,
      timerEndsAt: null,
      timerDurationSec: 0,
      fastMoney: ffGame.settings.fastMoneyEnabled
        ? {
            phase: 'voting',
            qualifyingTeam: 'A',
            candidateVotes: {},
            player1Id: null,
            player2Id: null,
            activePlayerSlot: 1,
            player1Name: 'Finalist 1',
            player2Name: 'Finalist 2',
            hidePlayer1FromProjector: true,
            timerRunning: false,
            timerRemainingMs: ffGame.settings.fastMoneyTimer1Sec * 1000,
            timerEndsAt: null,
            timerDurationSec: ffGame.settings.fastMoneyTimer1Sec,
            activePromptIndex: 0,
            passedPromptIndices: [],
            completedPromptIndices: [],
            revealCursor: 0,
            entries: ffGame.fastMoneyPrompts.slice(0, 5).map((p) => ({
              promptId: p.id,
              prompt: p.prompt,
              answer1: '',
              points1: 0,
              revealed1: false,
              answer2: '',
              points2: 0,
              revealed2: false,
            })),
            bonusAwarded: false,
          }
        : undefined,
    };
  }

  if (game.mode === 'millionaire' && game.millionaire) {
    const milGame = JSON.parse(JSON.stringify(game.millionaire)) as NonNullable<
      GameTemplate['millionaire']
    >;
    session.millionaire = {
      game: milGame,
      currentQuestionIndex: 0,
      hotSeatPlayerId: null,
      fastestFingerOpen: false,
      fastestFingerWinnerId: null,
      eliminatedIndices: [],
      lockedOptionIndex: null,
      resultRevealed: false,
      outcome: 'none',
      currentWinnings: 0,
      lifelines: {
        fiftyFiftyUsed: false,
        phoneFriendUsed: false,
        askAudienceUsed: false,
      },
      audiencePoll: null,
      phoneFriendEndsAt: null,
      questionTimerEndsAt: null,
      completedRuns: [],
    };
  }

  if (game.mode === 'the_floor' && game.theFloor) {
    const flGame = JSON.parse(JSON.stringify(game.theFloor)) as NonNullable<
      GameTemplate['theFloor']
    >;
    session.theFloor = {
      game: flGame,
      categories: flGame.categories.map((cat) => ({
        ...cat,
        ownerPlayerId: null,
        ownerName: null,
        conquered: false,
      })),
      activeDuel: null,
      challengerBuzzOpen: false,
      challengerBuzzWinner: null,
      completedDuels: [],
      tickCount: 0,
    };
  }

  if (game.mode === 'bingo') {
    const defaultSettings: BingoSettings = {
      variant: 'standard',
      autoDrawSec: 0,
      rounds: [
        { roundNumber: 1, pattern: 'any_line', prize: 2000 },
        { roundNumber: 2, pattern: 'four_corners', prize: 3000 },
        { roundNumber: 3, pattern: 'blackout', prize: 5000 },
      ],
    };
    const bGame = game.bingo
      ? (JSON.parse(JSON.stringify(game.bingo)) as NonNullable<GameTemplate['bingo']>)
      : { settings: defaultSettings };
    if (!Array.isArray(bGame.settings.rounds) || bGame.settings.rounds.length === 0) {
      bGame.settings.rounds = defaultSettings.rounds;
    }
    session.bingo = {
      game: bGame,
      currentRoundIndex: 0,
      drawnNumbers: [],
      remainingPool: [],
      latestBall: null,
      goldenNumbers: [],
      autoDrawActive: (bGame.settings.autoDrawSec || 0) > 0,
      playerCards: new Map<string, InternalBingoPlayerCard>(),
      lastWinner: null,
      falseBingoAlert: null,
      roundWinners: [],
    };
  }

  if (game.mode === 'deal_or_no_deal') {
    session.dealOrNoDeal = createDondRuntime(game.dealOrNoDeal?.settings);
  }

  if (game.mode === 'smarter_5th_grader') {
    session.smarter5th = createSmarter5thRuntime(game.smarter5th);
  }

  if (game.mode === 'mafia_werewolf') {
    session.mafiaWerewolf = createMafiaRuntime(game.mafiaWerewolf);
  }

  if (game.mode === 'scattergories') {
    session.scattergories = createScattergoriesRuntime(game.scattergories);
  }

  sessions.set(pin, session);
  sessionClients.set(pin, new Set());
  return session;
}

function sendToPlayer(session: InternalSession, playerId: string, payload: Record<string, unknown>) {
  const conns = sessionClients.get(session.pin);
  if (!conns) return;
  const serialized = JSON.stringify(payload);
  for (const c of conns) {
    if (c.playerId === playerId && c.ws.readyState === WebSocket.OPEN) {
      c.ws.send(serialized);
    }
  }
}

function assignUniqueBingoCard(
  session: InternalSession,
  playerId: string,
  playerName: string,
  requestedCode?: string
): { ok: true; card: InternalBingoPlayerCard } | { ok: false; error: string } {
  const b = session.bingo;
  if (!b) return { ok: false, error: 'Bingo runtime not active.' };
  const variant = b.game.settings.variant;

  const otherSignatures = new Set<string>();
  const otherCodes = new Set<string>();
  for (const [pid, card] of b.playerCards.entries()) {
    if (pid !== playerId) {
      otherSignatures.add(card.signature);
      otherCodes.add(card.code);
    }
  }

  if (requestedCode && requestedCode.trim().length > 0) {
    const normalized = normalizeCardCode(requestedCode, variant);
    const generated = generateBingoCardFromCode(normalized, variant);
    if (otherSignatures.has(generated.signature) || otherCodes.has(generated.code)) {
      return {
        ok: false,
        error: 'That card code matches another player’s card in this room. Try a different code.',
      };
    }
    const card: InternalBingoPlayerCard = {
      playerId,
      playerName,
      code: generated.code,
      signature: generated.signature,
      gridSize: generated.gridSize,
      headers: generated.headers,
      cells: generated.cells,
      markedIndices: new Set<number>(generated.gridSize === 5 ? [12] : []),
      falseClaimsCount: 0,
    };
    b.playerCards.set(playerId, card);
    return { ok: true, card };
  }

  for (let attempt = 0; attempt < 150; attempt++) {
    const code = generateRandomBingoCode(variant);
    const generated = generateBingoCardFromCode(code, variant);
    if (!otherSignatures.has(generated.signature) && !otherCodes.has(generated.code)) {
      const card: InternalBingoPlayerCard = {
        playerId,
        playerName,
        code: generated.code,
        signature: generated.signature,
        gridSize: generated.gridSize,
        headers: generated.headers,
        cells: generated.cells,
        markedIndices: new Set<number>(generated.gridSize === 5 ? [12] : []),
        falseClaimsCount: 0,
      };
      b.playerCards.set(playerId, card);
      return { ok: true, card };
    }
  }

  // Fallback guaranteed unique code
  const fallbackCode = `${BINGO_VARIANTS[variant].codePrefix}-${Date.now().toString(36).toUpperCase().slice(-6)}`;
  const generated = generateBingoCardFromCode(fallbackCode, variant);
  const card: InternalBingoPlayerCard = {
    playerId,
    playerName,
    code: generated.code,
    signature: generated.signature,
    gridSize: generated.gridSize,
    headers: generated.headers,
    cells: generated.cells,
    markedIndices: new Set<number>(generated.gridSize === 5 ? [12] : []),
    falseClaimsCount: 0,
  };
  b.playerCards.set(playerId, card);
  return { ok: true, card };
}

function stopBingoAutoDraw(session: InternalSession) {
  if (session.bingo?.autoDrawTimer) {
    clearInterval(session.bingo.autoDrawTimer);
    session.bingo.autoDrawTimer = undefined;
  }
}

function drawNextBingoBall(session: InternalSession): boolean {
  const b = session.bingo;
  if (!b || session.phase !== 'bingo_playing') return false;
  if (b.remainingPool.length === 0) {
    stopBingoAutoDraw(session);
    b.autoDrawActive = false;
    broadcastSession(session);
    return false;
  }
  const nextNum = b.remainingPool.pop()!;
  b.drawnNumbers.push(nextNum);
  const label = getBallLabel(nextNum, b.game.settings.variant);
  const prevSpin = b.latestBall?.spinNonce || 0;
  b.latestBall = {
    number: nextNum,
    label,
    spinNonce: prevSpin + 1,
    isGolden: b.goldenNumbers.includes(nextNum),
  };
  triggerCue(session, 'ball_spin');
  broadcastSession(session);
  return true;
}

function startBingoAutoDrawLoop(session: InternalSession) {
  stopBingoAutoDraw(session);
  const b = session.bingo;
  if (!b || !b.autoDrawActive) return;
  const intervalSec = Math.max(3, Math.min(20, b.game.settings.autoDrawSec || 5));
  b.autoDrawTimer = setInterval(() => {
    if (session.sessionClosed || session.phase !== 'bingo_playing' || !session.bingo?.autoDrawActive) {
      stopBingoAutoDraw(session);
      return;
    }
    drawNextBingoBall(session);
  }, intervalSec * 1000);
}

function startBingoRound(session: InternalSession, roundIndex: number) {
  const b = session.bingo;
  if (!b) return;
  stopBingoAutoDraw(session);
  const variant = b.game.settings.variant;
  const maxNumber = BINGO_VARIANTS[variant].maxNumber;

  // Ensure every connected/existing player has a unique card
  for (const p of session.players) {
    if (!b.playerCards.has(p.id)) {
      assignUniqueBingoCard(session, p.id, p.name);
    } else {
      const card = b.playerCards.get(p.id)!;
      card.playerName = p.name;
      card.markedIndices = new Set<number>(card.gridSize === 5 ? [12] : []);
      card.falseClaimsCount = 0;
    }
  }

  // Build shuffled pool 1..maxNumber
  const pool = Array.from({ length: maxNumber }, (_, i) => i + 1);
  for (let i = pool.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [pool[i], pool[j]] = [pool[j], pool[i]];
  }

  // For Golden Jackpot variant, mark 10 random numbers in pool as Golden Bonus Balls (2x prize)
  let goldenNumbers: number[] = [];
  if (variant === 'golden_jackpot') {
    const gCopy = [...pool];
    for (let i = gCopy.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [gCopy[i], gCopy[j]] = [gCopy[j], gCopy[i]];
    }
    goldenNumbers = gCopy.slice(0, 10);
  }

  b.currentRoundIndex = roundIndex;
  b.drawnNumbers = [];
  b.remainingPool = pool;
  b.latestBall = null;
  b.goldenNumbers = goldenNumbers;
  b.lastWinner = null;
  b.falseBingoAlert = null;
  b.autoDrawActive = (b.game.settings.autoDrawSec || 0) > 0;

  session.phase = 'bingo_playing';
  triggerCue(session, 'reveal');
  if (b.autoDrawActive) {
    startBingoAutoDrawLoop(session);
  }
}

function shuffleFloorItems(items: FloorItem[]): FloorItem[] {
  const arr = [...items];
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}

function finalizeFloorDuel(session: InternalSession, eliminatedSide: 'A' | 'B') {
  const fl = session.theFloor;
  if (!fl || !fl.activeDuel || fl.activeDuel.winnerSide) return;
  const duel = fl.activeDuel;
  if (session.floorTickInterval) {
    clearInterval(session.floorTickInterval);
    session.floorTickInterval = undefined;
  }

  const winnerSide: 'A' | 'B' = eliminatedSide === 'A' ? 'B' : 'A';
  const winnerId = winnerSide === 'A' ? duel.playerAId : duel.playerBId;
  const winnerName = winnerSide === 'A' ? duel.playerAName : duel.playerBName;
  const loserName = eliminatedSide === 'A' ? duel.playerAName : duel.playerBName;
  const winnerClockMs = winnerSide === 'A' ? duel.clockAMs : duel.clockBMs;

  if (eliminatedSide === 'A') duel.clockAMs = 0;
  else duel.clockBMs = 0;

  duel.winnerSide = winnerSide;
  duel.winnerName = winnerName;
  duel.loserName = loserName;
  duel.paused = true;

  const prize = fl.game.settings.duelWinPrize || 5000;
  let liveWinner = session.players.find(
    (p) => p.id === winnerId || p.name.toLowerCase() === winnerName.toLowerCase()
  );
  if (!liveWinner && winnerName) {
    liveWinner = {
      id: winnerId && winnerId !== 'custom_a' && winnerId !== 'custom_b'
        ? winnerId
        : `p_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 6)}`,
      name: winnerName,
      team: null,
      score: 0,
      connected: true,
      joinedAt: Date.now(),
    };
    session.players.push(liveWinner);
  }
  if (liveWinner) {
    liveWinner.score += prize;
  }

  const loserId = eliminatedSide === 'A' ? duel.playerAId : duel.playerBId;
  const existingLoser = session.players.find(
    (p) => p.id === loserId || p.name.toLowerCase() === loserName.toLowerCase()
  );
  if (!existingLoser && loserName) {
    session.players.push({
      id: loserId && loserId !== 'custom_a' && loserId !== 'custom_b'
        ? loserId
        : `p_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 6)}`,
      name: loserName,
      team: null,
      score: 0,
      connected: true,
      joinedAt: Date.now(),
    });
  }

  const catState = fl.categories.find((c) => c.id === duel.categoryId);
  if (catState) {
    catState.conquered = true;
    catState.ownerPlayerId = liveWinner ? liveWinner.id : winnerId;
    catState.ownerName = winnerName;
  }

  fl.completedDuels.unshift({
    categoryTitle: duel.categoryTitle,
    winnerName,
    loserName,
    prize,
    timeRemainingSec: Math.round((winnerClockMs / 1000) * 10) / 10,
  });

  triggerCue(session, 'victory', true);
  broadcastSession(session);
}

function syncFloorDuelClock(session: InternalSession): boolean {
  const fl = session.theFloor;
  if (!fl || !fl.activeDuel || fl.activeDuel.paused || fl.activeDuel.winnerSide) {
    return false;
  }
  const duel = fl.activeDuel;
  const now = Date.now();
  const elapsed = Math.max(0, now - duel.lastTickAt);
  duel.lastTickAt = now;

  if (duel.activeTurn === 'A') {
    duel.clockAMs = Math.max(0, duel.clockAMs - elapsed);
    if (duel.clockAMs <= 0) {
      finalizeFloorDuel(session, 'A');
      return true;
    }
  } else {
    duel.clockBMs = Math.max(0, duel.clockBMs - elapsed);
    if (duel.clockBMs <= 0) {
      finalizeFloorDuel(session, 'B');
      return true;
    }
  }
  return false;
}

function startFloorClockLoop(session: InternalSession) {
  if (session.floorTickInterval) {
    clearInterval(session.floorTickInterval);
    session.floorTickInterval = undefined;
  }
  session.floorTickInterval = setInterval(() => {
    const fl = session.theFloor;
    if (!fl || !fl.activeDuel || session.phase !== 'floor_duel') {
      if (session.floorTickInterval) {
        clearInterval(session.floorTickInterval);
        session.floorTickInterval = undefined;
      }
      return;
    }
    if (fl.activeDuel.paused || fl.activeDuel.winnerSide) {
      fl.activeDuel.lastTickAt = Date.now();
      return;
    }
    const ended = syncFloorDuelClock(session);
    if (ended) return;
    fl.tickCount += 1;
    // Sync clients periodically (clients also smoothly animate between broadcasts)
    if (fl.tickCount % 4 === 0) {
      broadcastSession(session);
    }
  }, 100);
}

function handleJeopardyBuzzerTimeout(session: InternalSession) {
  const j = session.jeopardy;
  if (!j) return;
  if (j.buzzerOpen && !j.activeRespondentId) {
    j.buzzerOpen = false;
    j.stealWindowOpen = false;
    j.timerEndsAt = null;
    triggerCue(session, 'wrong');
    broadcastSession(session);
  }
}

function handleJeopardyAnswerTimeout(session: InternalSession) {
  const j = session.jeopardy;
  if (!j || !j.activeRespondentId || !j.activeClueId) return;
  const clue = j.clueMap.get(j.activeClueId);
  const player = session.players.find((p) => p.id === j.activeRespondentId);
  if (!clue || !player) return;

  const delta = clue.isDailyDouble ? j.wagerAmount : clue.value;
  player.score -= delta;
  j.attemptedPlayerIds.add(player.id);
  j.lastOutcome = {
    correct: false,
    playerName: `${player.name} (Time Up)`,
    delta: -delta,
    timestamp: Date.now(),
  };
  j.activeRespondentId = null;
  j.timerEndsAt = null;
  triggerCue(session, 'wrong');

  if (!clue.isDailyDouble && (j.stealsRemaining === -1 || j.stealsRemaining > 0)) {
    if (j.stealsRemaining > 0) j.stealsRemaining -= 1;
    j.stealWindowOpen = true;
    j.buzzerOpen = true;
    const dur = j.game.settings.stealTimerSec;
    j.timerDurationSec = dur;
    j.timerEndsAt = Date.now() + dur * 1000;
    scheduleSessionTimer(session, dur, () => handleJeopardyBuzzerTimeout(session));
  } else {
    j.buzzerOpen = false;
    j.stealWindowOpen = false;
  }
  broadcastSession(session);
}

function scoreFastMoneyAnswer(
  rawAnswer: string,
  topAnswers: { text: string; points: number }[]
): number {
  const cleaned = rawAnswer
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9\s]/g, ' ')
    .replace(/\s+/g, ' ');
  if (!cleaned) return 0;
  const words = new Set(cleaned.split(' ').filter((w) => w.length >= 2));
  let best = 0;
  for (const item of topAnswers) {
    const target = item.text
      .trim()
      .toLowerCase()
      .replace(/[^a-z0-9\s]/g, ' ')
      .replace(/\s+/g, ' ');
    if (!target) continue;
    if (target === cleaned || target.includes(cleaned) || cleaned.includes(target)) {
      best = Math.max(best, item.points);
      continue;
    }
    const targetWords = target.split(' ').filter((w) => w.length >= 2);
    if (targetWords.some((tw) => words.has(tw))) {
      best = Math.max(best, item.points);
    }
  }
  return best;
}

function findNextFastMoneyPrompt(
  fm: NonNullable<InternalFeudRuntime['fastMoney']>,
  currentIdx: number
): number {
  const total = fm.entries.length;
  if (fm.completedPromptIndices.length >= total) return -1;
  const completedSet = new Set(fm.completedPromptIndices);
  const passedSet = new Set(fm.passedPromptIndices);

  for (let offset = 1; offset <= total; offset++) {
    const idx = (currentIdx + offset) % total;
    if (!completedSet.has(idx) && !passedSet.has(idx)) {
      return idx;
    }
  }
  const remainingPassed = fm.passedPromptIndices.filter((idx) => !completedSet.has(idx));
  if (remainingPassed.length > 0) {
    const otherPassed = remainingPassed.find((idx) => idx !== currentIdx);
    return otherPassed !== undefined ? otherPassed : remainingPassed[0];
  }
  return -1;
}

function finishFastMoneySlot(session: InternalSession) {
  const ff = session.familyFeud;
  if (!ff || !ff.fastMoney) return;
  const fm = ff.fastMoney;
  clearSessionTimer(session);
  fm.timerRunning = false;
  fm.timerEndsAt = null;
  fm.timerRemainingMs = 0;

  if (fm.phase === 'p1_playing') {
    fm.phase = 'p2_playing';
    fm.activePlayerSlot = 2;
    fm.activePromptIndex = 0;
    fm.passedPromptIndices = [];
    fm.completedPromptIndices = [];
    const sec = ff.game.settings.fastMoneyTimer2Sec;
    fm.timerDurationSec = sec;
    fm.timerRemainingMs = sec * 1000;
    triggerCue(session, 'reveal');
  } else if (fm.phase === 'p2_playing') {
    fm.phase = 'host_reveal';
    fm.hidePlayer1FromProjector = false;
    fm.revealCursor = 0;
    triggerCue(session, 'applause');
  }
  broadcastSession(session);
}

function startFastMoneyActiveTimer(session: InternalSession) {
  const ff = session.familyFeud;
  if (!ff || !ff.fastMoney) return;
  const fm = ff.fastMoney;
  clearSessionTimer(session);
  const remMs = fm.timerRemainingMs > 0 ? fm.timerRemainingMs : fm.timerDurationSec * 1000;
  fm.timerRunning = true;
  fm.timerEndsAt = Date.now() + remMs;
  scheduleSessionTimer(session, Math.ceil(remMs / 1000), () => {
    triggerCue(session, 'wrong');
    finishFastMoneySlot(session);
  });
}

function handleFeudTimerTimeout(session: InternalSession) {
  const ff = session.familyFeud;
  if (!ff) return;
  ff.timerEndsAt = null;
  if (session.phase === 'feud_faceoff') {
    ff.faceOffBuzzerOpen = false;
    triggerCue(session, 'wrong');
  }
  broadcastSession(session);
}

async function startServer() {
  const app = express();
  app.set('trust proxy', 1);
  const port = Number(process.env.PORT || 3000);

  const normalizeOrigin = (val: string) => val.trim().replace(/\/+$/, '');
  const corsOriginEnv = (process.env.CORS_ORIGIN || '').trim();
  const allowedOrigins = corsOriginEnv
    ? corsOriginEnv.split(',').map(normalizeOrigin).filter(Boolean)
    : [];

  app.use(
    cors({
      origin: (origin, cb) => {
        if (!origin) return cb(null, true);
        const normalized = normalizeOrigin(origin);
        if (allowedOrigins.length === 0 || allowedOrigins.includes(normalized)) {
          return cb(null, true);
        }
        return cb(new Error('CORS origin not allowed'));
      },
      credentials: true,
    })
  );
  app.use(express.json({ limit: '10mb' }));

  app.get('/api/health', (_req, res) => {
    res.json({
      ok: true,
      timestamp: new Date().toISOString(),
      activeSessions: sessions.size,
    });
  });

  app.get('/api/floor-photo', handleFloorPhotoRequest);

  app.get('/api/games', (_req, res) => {
    res.json({ games: listGames() });
  });

  app.get('/api/games/:id', (req, res) => {
    const game = getStoredGameById(req.params.id);
    if (!game) return res.status(404).json({ error: 'Game not found' });
    res.json({ game: sanitizeGameForClient(game) });
  });

  app.post('/api/games/:id/verify-pin', (req, res) => {
    const { pin } = req.body as { pin?: string };
    const game = getStoredGameById(req.params.id);
    if (!game) return res.status(404).json({ error: 'Game not found' });
    const valid = verifyGameLockPin(req.params.id, pin);
    if (!valid) return res.status(403).json({ error: 'Incorrect game PIN' });
    res.json({ valid: true });
  });

  app.post('/api/games', (req, res) => {
    const body = req.body as Partial<GameTemplate> & { lockPin?: string };
    if (!body.title || !body.mode) {
      return res.status(400).json({ error: 'Title and mode are required' });
    }
    if (body.lockPin && !/^\d{4}$/.test(body.lockPin)) {
      return res.status(400).json({ error: 'Lock PIN must be exactly 4 digits' });
    }
    const created = createGame({
      title: body.title.trim(),
      description: (body.description || '').trim(),
      mode: body.mode,
      lockPin: body.lockPin,
      jeopardy: body.jeopardy,
      familyFeud: body.familyFeud,
      millionaire: body.millionaire,
      theFloor: body.theFloor,
      bingo: body.bingo,
      dealOrNoDeal: body.dealOrNoDeal,
      smarter5th: body.smarter5th,
      mafiaWerewolf: body.mafiaWerewolf,
      scattergories: body.scattergories,
    });
    res.status(201).json({ game: sanitizeGameForClient(created) });
  });

  app.put('/api/games/:id', (req, res) => {
    const existing = getStoredGameById(req.params.id);
    if (!existing) return res.status(404).json({ error: 'Game not found' });
    if (
      existing.isBuiltIn &&
      (existing.mode === 'bingo' || existing.mode === 'deal_or_no_deal')
    ) {
      return res.status(403).json({
        error:
          'Built-in Bingo and Deal or No Deal games cannot be edited. Duplicate the game to customize.',
      });
    }
    const body = req.body as Partial<GameTemplate> & {
      authPin?: string;
      lockPin?: string;
      removeLockPin?: boolean;
    };
    if (!verifyGameLockPin(req.params.id, body.authPin)) {
      return res.status(403).json({ error: 'Valid 4-digit PIN required to modify this game' });
    }
    if (body.lockPin && body.lockPin.trim() !== '' && !/^\d{4}$/.test(body.lockPin.trim())) {
      return res.status(400).json({ error: 'Lock PIN must be exactly 4 digits' });
    }
    const updated = updateGame(req.params.id, {
      title: body.title,
      description: body.description,
      jeopardy: body.jeopardy,
      familyFeud: body.familyFeud,
      millionaire: body.millionaire,
      theFloor: body.theFloor,
      bingo: body.bingo,
      dealOrNoDeal: body.dealOrNoDeal,
      smarter5th: body.smarter5th,
      mafiaWerewolf: body.mafiaWerewolf,
      scattergories: body.scattergories,
      lockPin: body.lockPin,
      removeLockPin: body.removeLockPin,
    });
    if (!updated) return res.status(404).json({ error: 'Game not found' });
    res.json({ game: sanitizeGameForClient(updated) });
  });

  app.delete('/api/games/:id', (req, res) => {
    const existing = getStoredGameById(req.params.id);
    if (!existing) return res.status(404).json({ error: 'Game not found' });
    if (existing.isBuiltIn) {
      return res.status(400).json({ error: 'Built-in showcase games cannot be deleted' });
    }
    const { authPin } = (req.body || {}) as { authPin?: string };
    if (!verifyGameLockPin(req.params.id, authPin)) {
      return res.status(403).json({ error: 'Valid 4-digit PIN required to delete this game' });
    }
    deleteGame(req.params.id);
    res.json({ deleted: true });
  });

  app.post('/api/games/:id/duplicate', (req, res) => {
    const copy = duplicateGame(req.params.id);
    if (!copy) return res.status(404).json({ error: 'Game not found' });
    res.status(201).json({ game: sanitizeGameForClient(copy) });
  });

  app.post('/api/ai/generate', async (req, res) => {
    try {
      const body = req.body as {
        mode: GameMode;
        topic: string;
        categoryCount?: number;
        categoryType?: FloorCategoryType;
        roundCount?: number;
        difficulty?: 'casual' | 'balanced' | 'challenging';
        answersInQuestionFormat?: boolean;
        includeFastMoney?: boolean;
      };
      if (!body.topic || !body.topic.trim()) {
        return res.status(400).json({ error: 'Topic is required' });
      }
      if (body.mode === 'jeopardy') {
        const result = await generateJeopardyGame({
          topic: body.topic.trim(),
          categoryCount: body.categoryCount || 5,
          difficulty: body.difficulty || 'balanced',
          answersInQuestionFormat: body.answersInQuestionFormat ?? true,
        });
        return res.json({ mode: 'jeopardy', result });
      }
      if (body.mode === 'family_feud') {
        const result = await generateFamilyFeudGame({
          topic: body.topic.trim(),
          roundCount: body.roundCount || 4,
          difficulty: body.difficulty || 'balanced',
          includeFastMoney: body.includeFastMoney ?? true,
        });
        return res.json({ mode: 'family_feud', result });
      }
      if (body.mode === 'millionaire') {
        const result = await generateMillionaireGame({
          topic: body.topic.trim(),
          difficulty: body.difficulty || 'balanced',
        });
        return res.json({ mode: 'millionaire', result });
      }
      if (body.mode === 'the_floor') {
        const result = await generateTheFloorGame({
          topic: body.topic.trim(),
          categoryCount: body.categoryCount || 8,
          categoryType: body.categoryType,
          difficulty: body.difficulty || 'balanced',
        });
        return res.json({ mode: 'the_floor', result });
      }
      return res.status(400).json({ error: 'Unsupported game mode' });
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'AI generation failed';
      return res.status(500).json({ error: msg });
    }
  });

  app.post('/api/ai/floor-category', async (req, res) => {
    try {
      const body = req.body as {
        topic?: string;
        categoryType?: FloorCategoryType;
        itemCount?: number;
      };
      if (!body.topic || !body.topic.trim()) {
        return res.status(400).json({ error: 'Category topic is required' });
      }
      const category = await generateTheFloorSingleCategory({
        topic: body.topic.trim(),
        categoryType: body.categoryType,
        itemCount: body.itemCount || 14,
      });
      return res.json({ category });
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Failed to generate category';
      return res.status(500).json({ error: msg });
    }
  });

  app.get('/api/history', (_req, res) => {
    res.json({ history: listHistory() });
  });

  app.post('/api/history/reset', (req, res) => {
    const { pincode } = req.body as { pincode?: string };
    if ((pincode || '').trim() !== getAdminPincode()) {
      return res.status(403).json({ error: 'Invalid admin pincode' });
    }
    clearHistory();
    res.json({ reset: true });
  });

  app.post('/api/sessions', (req, res) => {
    const { gameId } = req.body as { gameId?: string };
    if (!gameId) return res.status(400).json({ error: 'gameId is required' });
    const stored = getStoredGameById(gameId);
    if (!stored) return res.status(404).json({ error: 'Game not found' });
    const clean = sanitizeGameForClient(stored);
    const session = initSessionFromGame(clean);
    res.status(201).json({
      pin: session.pin,
      hostToken: session.hostToken,
      state: buildPublicView(session, true),
    });
  });

  app.get('/api/sessions/:pin', (req, res) => {
    const session = sessions.get(req.params.pin);
    if (!session || session.sessionClosed) {
      return res.status(404).json({ error: 'Active session not found for this PIN' });
    }
    res.json({
      pin: session.pin,
      gameTitle: session.gameTitle,
      mode: session.mode,
      phase: session.phase,
      playerCount: session.players.length,
    });
  });

  if (process.env.NODE_ENV !== 'production') {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.resolve(process.cwd(), 'dist');
    const indexHtmlPath = path.join(distPath, 'index.html');
    if (fs.existsSync(indexHtmlPath)) {
      app.use(express.static(distPath));
      app.get('*', (_req, res) => {
        res.sendFile(indexHtmlPath);
      });
    } else {
      app.get('/', (_req, res) => {
        res.json({
          ok: true,
          service: 'Game Night Live API & WebSocket Server',
          health: '/api/health',
        });
      });
    }
  }

  const server = http.createServer(app);
  const wss = new WebSocketServer({ server, path: '/ws' });

  wss.on('connection', (ws) => {
    let conn: ClientConn | null = null;

    ws.on('message', (raw) => {
      let msg: Record<string, unknown>;
      try {
        msg = JSON.parse(raw.toString()) as Record<string, unknown>;
      } catch {
        return;
      }

      const type = String(msg.type || '');

      if (type === 'join_session') {
        const pin = String(msg.pin || '').trim();
        const role = String(msg.role || 'player') as 'host' | 'projector' | 'player';
        const session = sessions.get(pin);
        if (!session || session.sessionClosed) {
          ws.send(JSON.stringify({ type: 'error', error: 'Game session not found or already closed.' }));
          return;
        }

        if (role === 'host') {
          const token = String(msg.hostToken || '');
          if (token !== session.hostToken) {
            ws.send(JSON.stringify({ type: 'error', error: 'Invalid host authorization token.' }));
            return;
          }
        }

        let assignedPlayerId: string | undefined;
        if (role === 'player') {
          const requestedId = typeof msg.playerId === 'string' ? msg.playerId : undefined;
          const playerName = String(msg.playerName || '').trim().slice(0, 28);
          if (!playerName) {
            ws.send(JSON.stringify({ type: 'error', error: 'Display name is required.' }));
            return;
          }
          let player = requestedId
            ? session.players.find((p) => p.id === requestedId)
            : undefined;
          if (!player) {
            // Auto-balance team assignment for Family Feud
            const countA = session.players.filter((p) => p.team === 'A').length;
            const countB = session.players.filter((p) => p.team === 'B').length;
            const autoTeam: 'A' | 'B' | null =
              session.mode === 'family_feud' ? (countA <= countB ? 'A' : 'B') : null;
            player = {
              id: `p_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 6)}`,
              name: playerName,
              team: autoTeam,
              score: 0,
              connected: true,
              joinedAt: Date.now(),
            };
            session.players.push(player);
          } else {
            player.name = playerName;
            player.connected = true;
          }
          if (session.mode === 'bingo' && session.bingo) {
            const existingCard = session.bingo.playerCards.get(player.id);
            if (!existingCard) {
              assignUniqueBingoCard(session, player.id, player.name);
            } else {
              existingCard.playerName = player.name;
            }
          }
          if (session.mode === 'deal_or_no_deal' && session.dealOrNoDeal) {
            ensureDondPlayerInit(makeDondAdapter(session), player);
          }
          if (session.mode === 'smarter_5th_grader' && session.smarter5th) {
            ensureSmarter5thPlayerInit(makeSmarter5thAdapter(session), player);
          }
          if (session.mode === 'mafia_werewolf' && session.mafiaWerewolf) {
            ensureMafiaPlayerInit(makeMafiaAdapter(session), player);
          }
          if (session.mode === 'scattergories' && session.scattergories) {
            ensureScattergoriesPlayerInit(makeScattergoriesAdapter(session), player);
          }
          assignedPlayerId = player.id;
        }

        conn = { ws, pin, role, playerId: assignedPlayerId };
        if (!sessionClients.has(pin)) {
          sessionClients.set(pin, new Set());
        }
        sessionClients.get(pin)!.add(conn);

        ws.send(
          JSON.stringify({
            type: 'joined',
            pin,
            role,
            playerId: assignedPlayerId,
            state: buildPublicView(session, role === 'host', assignedPlayerId),
          })
        );
        broadcastSession(session);
        return;
      }

      if (!conn) return;
      const session = sessions.get(conn.pin);
      if (!session || session.sessionClosed) return;

      // Player buzz action (both Jeopardy and Family Feud Face-Off)
      if (type === 'player:buzz' && conn.role === 'player' && conn.playerId) {
        const player = session.players.find((p) => p.id === conn!.playerId);
        if (!player) return;

        if (session.mode === 'jeopardy' && session.jeopardy) {
          const j = session.jeopardy;
          if (!j.buzzerOpen || j.activeRespondentId || j.attemptedPlayerIds.has(player.id)) {
            return;
          }
          j.buzzerOpen = false;
          j.activeRespondentId = player.id;
          const dur = j.game.settings.answerTimerSec;
          j.timerDurationSec = dur;
          j.timerEndsAt = Date.now() + dur * 1000;
          triggerCue(session, 'buzzer');
          scheduleSessionTimer(session, dur, () => handleJeopardyAnswerTimeout(session));
          broadcastSession(session);
        } else if (session.mode === 'family_feud' && session.familyFeud) {
          const ff = session.familyFeud;
          if (
            session.phase !== 'feud_faceoff' ||
            ff.faceOffStage !== 'waiting_buzz' ||
            !ff.faceOffBuzzerOpen ||
            ff.faceOffWinnerId
          ) {
            return;
          }
          // Only the selected initial participants for Team A / Team B can buzz
          if (
            player.id !== ff.faceOffParticipants.A &&
            player.id !== ff.faceOffParticipants.B
          ) {
            return;
          }
          ff.faceOffBuzzerOpen = false;
          ff.faceOffWinnerId = player.id;
          ff.faceOffWinnerTeam = player.team || 'A';
          ff.faceOffActiveTeam = player.team || 'A';
          ff.timerEndsAt = null;
          clearSessionTimer(session);
          triggerCue(session, 'buzzer');
          broadcastSession(session);
        } else if (session.mode === 'millionaire' && session.millionaire) {
          const m = session.millionaire;
          if (!m.fastestFingerOpen || m.fastestFingerWinnerId) return;
          m.fastestFingerOpen = false;
          m.fastestFingerWinnerId = player.id;
          m.hotSeatPlayerId = player.id;
          triggerCue(session, 'buzzer');
          broadcastSession(session);
        } else if (session.mode === 'the_floor' && session.theFloor) {
          const fl = session.theFloor;
          if (!fl.challengerBuzzOpen || fl.challengerBuzzWinner) return;
          fl.challengerBuzzOpen = false;
          fl.challengerBuzzWinner = { id: player.id, name: player.name };
          triggerCue(session, 'buzzer');
          broadcastSession(session);
        }
        return;
      }

      // Family Feud Player Actions (Initial Participant, Play/Pass, Fast Money Voting & Sequential Play)
      if (conn.role === 'player' && conn.playerId && session.mode === 'family_feud' && session.familyFeud) {
        const ff = session.familyFeud;
        const player = session.players.find((p) => p.id === conn!.playerId);
        if (!player) return;

        if (type === 'player:feud_volunteer') {
          if (
            session.phase !== 'feud_faceoff' ||
            ff.faceOffWinnerId ||
            ff.faceOffAttempts.length > 0
          ) {
            return;
          }
          const team: 'A' | 'B' = player.team === 'B' ? 'B' : 'A';
          ff.faceOffParticipants[team] = player.id;
          broadcastSession(session);
          return;
        }

        if (type === 'player:feud_decision') {
          if (session.phase !== 'feud_play_or_pass' || !ff.faceOffWinnerTeam) return;
          const playerTeam: 'A' | 'B' = player.team === 'B' ? 'B' : 'A';
          if (player.id !== ff.faceOffWinnerId && playerTeam !== ff.faceOffWinnerTeam) {
            return;
          }
          const decision = msg.decision === 'pass' ? 'pass' : 'play';
          const winningTeam = ff.faceOffWinnerTeam;
          ff.controllingTeam =
            decision === 'play' ? winningTeam : winningTeam === 'A' ? 'B' : 'A';
          ff.faceOffBuzzerOpen = false;
          ff.strikes = 0;
          ff.timerEndsAt = null;
          clearSessionTimer(session);
          session.phase = 'feud_play';
          triggerCue(session, 'reveal');
          broadcastSession(session);
          return;
        }

        if (type === 'player:feud_fm_vote') {
          const fm = ff.fastMoney;
          if (!fm || session.phase !== 'feud_fast_money' || fm.phase !== 'voting') return;
          if ((player.team || 'A') !== fm.qualifyingTeam) return;
          const candidateId = String(msg.candidateId || '');
          const candidate = session.players.find(
            (p) => p.id === candidateId && (p.team || 'A') === fm.qualifyingTeam
          );
          if (!candidate) return;
          fm.candidateVotes[player.id] = candidate.id;
          broadcastSession(session);
          return;
        }

        if (type === 'player:feud_fm_start_timer') {
          const fm = ff.fastMoney;
          if (!fm || session.phase !== 'feud_fast_money') return;
          const activePid = fm.phase === 'p1_playing' ? fm.player1Id : fm.phase === 'p2_playing' ? fm.player2Id : null;
          if (activePid && player.id !== activePid) return;
          if ((fm.phase === 'p1_playing' || fm.phase === 'p2_playing') && !fm.timerRunning) {
            startFastMoneyActiveTimer(session);
            broadcastSession(session);
          }
          return;
        }

        if (type === 'player:feud_fm_submit') {
          const fm = ff.fastMoney;
          if (!fm || session.phase !== 'feud_fast_money') return;
          if (fm.phase !== 'p1_playing' && fm.phase !== 'p2_playing') return;
          const slot = fm.phase === 'p1_playing' ? 1 : 2;
          const activePid = slot === 1 ? fm.player1Id : fm.player2Id;
          if (activePid && player.id !== activePid) return;
          if (!fm.timerRunning) {
            startFastMoneyActiveTimer(session);
          }

          const idx = fm.activePromptIndex;
          const entry = fm.entries[idx];
          if (!entry) return;
          const isPass = Boolean(msg.pass);

          if (isPass) {
            if (
              !fm.completedPromptIndices.includes(idx) &&
              !fm.passedPromptIndices.includes(idx)
            ) {
              fm.passedPromptIndices.push(idx);
            }
            const nextIdx = findNextFastMoneyPrompt(fm, idx);
            if (nextIdx !== -1) {
              fm.activePromptIndex = nextIdx;
            }
            broadcastSession(session);
            return;
          }

          const answerText = String(msg.answer || '').trim().slice(0, 80);
          if (!answerText) return;
          const promptDef = ff.game.fastMoneyPrompts[idx];
          const computedPoints = promptDef
            ? scoreFastMoneyAnswer(answerText, promptDef.topAnswers)
            : 0;

          if (slot === 1) {
            entry.answer1 = answerText;
            entry.points1 = computedPoints;
            entry.revealed1 = false;
          } else {
            entry.answer2 = answerText;
            entry.points2 = computedPoints;
            entry.revealed2 = false;
          }

          if (!fm.completedPromptIndices.includes(idx)) {
            fm.completedPromptIndices.push(idx);
          }
          fm.passedPromptIndices = fm.passedPromptIndices.filter((pIdx) => pIdx !== idx);

          const nextIdx = findNextFastMoneyPrompt(fm, idx);
          if (nextIdx === -1) {
            finishFastMoneySlot(session);
          } else {
            fm.activePromptIndex = nextIdx;
            broadcastSession(session);
          }
          return;
        }
        return;
      }

      // Active contestant on The Floor can trigger Pass (-3s penalty) directly from phone
      if (type === 'player:floor_pass' && conn.role === 'player' && conn.playerId && session.mode === 'the_floor' && session.theFloor) {
        const fl = session.theFloor;
        const duel = fl.activeDuel;
        if (!duel || duel.paused || duel.winnerSide || session.phase !== 'floor_duel') return;
        const activeId = duel.activeTurn === 'A' ? duel.playerAId : duel.playerBId;
        if (conn.playerId !== activeId) return;

        const ended = syncFloorDuelClock(session);
        if (ended) return;

        const penaltyMs = Math.max(1000, (fl.game.settings.passPenaltySec || 3) * 1000);
        const currentRaw =
          duel.itemsQueue.length > 0
            ? duel.itemsQueue[duel.itemCursor % duel.itemsQueue.length]
            : null;

        duel.lastPenaltyNonce += 1;
        duel.lastPenaltyTurn = duel.activeTurn;
        if (currentRaw) {
          duel.lastResolved = {
            text: `${currentRaw.answer} (Passed -${fl.game.settings.passPenaltySec || 3}s)`,
            action: 'pass',
            timestamp: Date.now(),
          };
        }
        triggerCue(session, 'strike');

        if (duel.activeTurn === 'A') {
          duel.passesA += 1;
          duel.clockAMs = Math.max(0, duel.clockAMs - penaltyMs);
          if (duel.clockAMs <= 0) {
            finalizeFloorDuel(session, 'A');
            return;
          }
        } else {
          duel.passesB += 1;
          duel.clockBMs = Math.max(0, duel.clockBMs - penaltyMs);
          if (duel.clockBMs <= 0) {
            finalizeFloorDuel(session, 'B');
            return;
          }
        }
        duel.itemCursor += 1;
        duel.lastTickAt = Date.now();
        broadcastSession(session);
        return;
      }

      // Player Millionaire actions (Hot Seat lock/lifelines/walk away + Audience Poll vote)
      if (conn.role === 'player' && conn.playerId && session.mode === 'millionaire' && session.millionaire) {
        const m = session.millionaire;
        const player = session.players.find((p) => p.id === conn!.playerId);
        if (!player) return;

        if (type === 'player:millionaire_audience_vote') {
          if (!m.audiencePoll || !m.audiencePoll.open) return;
          if (player.id === m.hotSeatPlayerId) return; // Hot seat player cannot vote in Ask the Audience
          if (m.audiencePoll.votedPlayerIds.has(player.id)) return;
          const optIdx = Number(msg.optionIndex);
          if (optIdx < 0 || optIdx > 3 || m.eliminatedIndices.includes(optIdx)) return;
          m.audiencePoll.votes[optIdx] += 1;
          m.audiencePoll.votedPlayerIds.add(player.id);
          broadcastSession(session);
          return;
        }

        if (player.id === m.hotSeatPlayerId) {
          if (type === 'player:millionaire_lock_answer') {
            if (m.resultRevealed || m.outcome === 'walked_away' || m.outcome === 'wrong') return;
            const optIdx = Number(msg.optionIndex);
            if (optIdx < 0 || optIdx > 3 || m.eliminatedIndices.includes(optIdx)) return;
            m.lockedOptionIndex = optIdx;
            triggerCue(session, 'final_answer');
            broadcastSession(session);
            return;
          }
          if (type === 'player:millionaire_use_lifeline') {
            if (m.resultRevealed || m.lockedOptionIndex !== null) return;
            const lifeline = String(msg.lifeline || '');
            const q = m.game.questions[m.currentQuestionIndex];
            if (!q) return;
            if (lifeline === 'fifty_fifty' && !m.lifelines.fiftyFiftyUsed) {
              m.lifelines.fiftyFiftyUsed = true;
              const wrongIndices = [0, 1, 2, 3].filter((i) => i !== q.correctIndex);
              for (let i = wrongIndices.length - 1; i > 0; i--) {
                const j = Math.floor(Math.random() * (i + 1));
                [wrongIndices[i], wrongIndices[j]] = [wrongIndices[j], wrongIndices[i]];
              }
              m.eliminatedIndices = wrongIndices.slice(0, 2);
              triggerCue(session, 'reveal');
              broadcastSession(session);
            } else if (lifeline === 'phone_friend' && !m.lifelines.phoneFriendUsed) {
              m.lifelines.phoneFriendUsed = true;
              const dur = m.game.settings.phoneFriendTimerSec || 30;
              m.phoneFriendEndsAt = Date.now() + dur * 1000;
              triggerCue(session, 'daily_double');
              scheduleSessionTimer(session, dur, () => {
                if (session.millionaire) {
                  session.millionaire.phoneFriendEndsAt = null;
                  triggerCue(session, 'tick');
                  broadcastSession(session);
                }
              });
              broadcastSession(session);
            } else if (lifeline === 'ask_audience' && !m.lifelines.askAudienceUsed) {
              m.lifelines.askAudienceUsed = true;
              const dur = m.game.settings.audiencePollTimerSec || 20;
              m.audiencePoll = {
                open: true,
                votes: [0, 0, 0, 0],
                votedPlayerIds: new Set<string>(),
                endsAt: Date.now() + dur * 1000,
              };
              triggerCue(session, 'reveal');
              scheduleSessionTimer(session, dur, () => {
                if (session.millionaire?.audiencePoll) {
                  session.millionaire.audiencePoll.open = false;
                  session.millionaire.audiencePoll.endsAt = null;
                  broadcastSession(session);
                }
              });
              broadcastSession(session);
            }
            return;
          }
          if (type === 'player:millionaire_walk_away') {
            if (m.resultRevealed || m.lockedOptionIndex !== null) return;
            clearSessionTimer(session);
            m.outcome = 'walked_away';
            m.resultRevealed = true;
            m.phoneFriendEndsAt = null;
            if (m.audiencePoll) m.audiencePoll.open = false;
            player.score = Math.max(player.score, m.currentWinnings);
            m.completedRuns.push({
              playerId: player.id,
              playerName: player.name,
              winnings: m.currentWinnings,
              reachedQuestion: m.currentQuestionIndex + 1,
              outcome: 'walked_away',
            });
            triggerCue(session, 'applause', m.currentWinnings > 0);
            broadcastSession(session);
            return;
          }
        }
        return;
      }

      // Player Bingo actions (Shuffle/Load card when unlocked, Manual Daub, BINGO Claim)
      if (conn.role === 'player' && conn.playerId && session.mode === 'bingo' && session.bingo) {
        const b = session.bingo;
        const player = session.players.find((p) => p.id === conn!.playerId);
        if (!player) return;

        if (type === 'player:bingo_new_card') {
          if (session.phase === 'bingo_playing') {
            sendToPlayer(session, player.id, {
              type: 'bingo_notice',
              severity: 'warn',
              message: 'Cards are locked while the round is in progress!',
            });
            return;
          }
          if (session.phase !== 'lobby' && session.phase !== 'bingo_round_end') return;
          const res = assignUniqueBingoCard(session, player.id, player.name);
          if (res.ok) {
            sendToPlayer(session, player.id, {
              type: 'bingo_notice',
              severity: 'info',
              message: `New unique card ready (${res.card.code}).`,
            });
            broadcastSession(session);
          }
          return;
        }

        if (type === 'player:bingo_load_code') {
          if (session.phase === 'bingo_playing') {
            sendToPlayer(session, player.id, {
              type: 'bingo_notice',
              severity: 'warn',
              message: 'Cards are locked while the round is in progress!',
            });
            return;
          }
          if (session.phase !== 'lobby' && session.phase !== 'bingo_round_end') return;
          const codeInput = String(msg.code || '').trim();
          if (!codeInput) {
            sendToPlayer(session, player.id, {
              type: 'bingo_notice',
              severity: 'warn',
              message: 'Enter a Bingo Card Code to load.',
            });
            return;
          }
          const res = assignUniqueBingoCard(session, player.id, player.name, codeInput);
          if (!res.ok) {
            sendToPlayer(session, player.id, {
              type: 'bingo_notice',
              severity: 'warn',
              message: res.error,
            });
            return;
          }
          sendToPlayer(session, player.id, {
            type: 'bingo_notice',
            severity: 'info',
            message: `Loaded card ${res.card.code}!`,
          });
          broadcastSession(session);
          return;
        }

        if (type === 'player:bingo_toggle_cell') {
          if (session.phase !== 'bingo_playing') return;
          const card = b.playerCards.get(player.id);
          if (!card) return;
          const idx = Number(msg.cellIndex);
          if (!Number.isInteger(idx) || idx < 0 || idx >= card.cells.length) return;
          const val = card.cells[idx];
          if (val === null) return; // FREE space stays marked
          const drawnSet = new Set(b.drawnNumbers);
          if (!drawnSet.has(val)) {
            sendToPlayer(session, player.id, {
              type: 'bingo_notice',
              severity: 'warn',
              message: `${getBallLabel(val, b.game.settings.variant)} has not been drawn yet!`,
            });
            return;
          }
          if (card.markedIndices.has(idx)) {
            card.markedIndices.delete(idx);
          } else {
            card.markedIndices.add(idx);
          }
          broadcastSession(session);
          return;
        }

        if (type === 'player:bingo_claim') {
          if (session.phase !== 'bingo_playing') return;
          const card = b.playerCards.get(player.id);
          if (!card) return;
          const roundCfg =
            b.game.settings.rounds[b.currentRoundIndex] ||
            b.game.settings.rounds[0] || {
              roundNumber: 1,
              pattern: 'any_line' as BingoPattern,
              prize: 2000,
            };
          const drawnSet = new Set(b.drawnNumbers);
          const evalRes = evaluateBingoCard(
            card.cells,
            card.gridSize,
            drawnSet,
            card.markedIndices,
            roundCfg.pattern
          );

          if (evalRes.isBingo) {
            stopBingoAutoDraw(session);
            b.autoDrawActive = false;

            // Golden Bonus check: if variant is golden_jackpot and any winning cell's number is in goldenNumbers
            const goldenSet = new Set(b.goldenNumbers);
            const goldenBonusApplied =
              b.game.settings.variant === 'golden_jackpot' &&
              evalRes.winningIndices.some((idx) => {
                const v = card.cells[idx];
                return v !== null && goldenSet.has(v);
              });
            const prizeAwarded = goldenBonusApplied ? roundCfg.prize * 2 : roundCfg.prize;
            player.score += prizeAwarded;

            const winnerInfo: BingoWinnerInfo = {
              roundNumber: b.currentRoundIndex + 1,
              playerId: player.id,
              playerName: player.name,
              prizeAwarded,
              goldenBonusApplied,
              pattern: roundCfg.pattern,
              cardCode: card.code,
              gridSize: card.gridSize,
              headers: card.headers,
              cells: card.cells,
              markedIndices: Array.from(card.markedIndices),
              winningIndices: evalRes.winningIndices,
              timestamp: Date.now(),
            };
            b.lastWinner = winnerInfo;
            b.roundWinners.push(winnerInfo);
            b.falseBingoAlert = null;
            session.phase = 'bingo_round_end';
            triggerCue(session, 'victory', true);
            broadcastSession(session);
            return;
          }

          // FALSE BINGO PENALTY: replace one random correct (drawn + marked) number with a new number
          card.falseClaimsCount += 1;
          const correctMarkedIndices: number[] = [];
          for (const idx of card.markedIndices) {
            const val = card.cells[idx];
            if (val !== null && drawnSet.has(val)) {
              correctMarkedIndices.push(idx);
            }
          }
          let lostNumber: number | null = null;
          let replacedWithNumber: number | null = null;
          let lostIdx: number | null = null;
          if (correctMarkedIndices.length > 0) {
            lostIdx =
              correctMarkedIndices[Math.floor(Math.random() * correctMarkedIndices.length)];
            lostNumber = card.cells[lostIdx];
            card.markedIndices.delete(lostIdx);

            // Pick a replacement number in the same column not already on this player's card
            const variantMeta = BINGO_VARIANTS[b.game.settings.variant];
            const colSpan = variantMeta.maxNumber / card.gridSize;
            const colIdx = lostIdx % card.gridSize;
            const colStart = colIdx * colSpan + 1;
            const colEnd = (colIdx + 1) * colSpan;
            const onCard = new Set(
              card.cells.filter((v): v is number => v !== null)
            );
            const undrawnColCandidates: number[] = [];
            const allUnusedColCandidates: number[] = [];
            for (let n = colStart; n <= colEnd; n++) {
              if (!onCard.has(n)) {
                allUnusedColCandidates.push(n);
                if (!drawnSet.has(n)) {
                  undrawnColCandidates.push(n);
                }
              }
            }
            const poolToUse =
              undrawnColCandidates.length > 0
                ? undrawnColCandidates
                : allUnusedColCandidates;
            if (poolToUse.length > 0) {
              replacedWithNumber =
                poolToUse[Math.floor(Math.random() * poolToUse.length)];
              card.cells[lostIdx] = replacedWithNumber;
              card.signature = card.cells
                .map((v) => (v === null ? 'F' : String(v)))
                .join(',');
            }
          }

          const prevAlertNonce = b.falseBingoAlert?.nonce || 0;
          b.falseBingoAlert = {
            nonce: prevAlertNonce + 1,
            playerId: player.id,
            playerName: player.name,
            lostNumber,
            replacedWithNumber,
          };
          triggerCue(session, 'strike');
          const variant = b.game.settings.variant;
          sendToPlayer(session, player.id, {
            type: 'bingo_notice',
            severity: 'penalty',
            penaltyCellIndex: lostIdx,
            lostNumber,
            replacedWithNumber,
            message:
              lostNumber !== null && replacedWithNumber !== null
                ? `False Bingo! ${getBallLabel(lostNumber, variant)} was replaced with a new number (${getBallLabel(replacedWithNumber, variant)}).`
                : lostNumber !== null
                  ? `False Bingo! ${getBallLabel(lostNumber, variant)} was unmarked as a penalty.`
                  : 'False Bingo! You still need more matching numbers for this pattern.',
          });
          broadcastSession(session);
          return;
        }
        return;
      }

      // Player Deal or No Deal actions
      if (conn.role === 'player' && conn.playerId && session.mode === 'deal_or_no_deal' && session.dealOrNoDeal) {
        const player = session.players.find((p) => p.id === conn!.playerId);
        if (player && handleDondPlayerAction(makeDondAdapter(session), player, type, msg)) {
          return;
        }
        return;
      }

      // Player Are You Smarter Than a 5th Grader actions
      if (conn.role === 'player' && conn.playerId && session.mode === 'smarter_5th_grader' && session.smarter5th) {
        const player = session.players.find((p) => p.id === conn!.playerId);
        if (player && handleSmarter5thPlayerAction(makeSmarter5thAdapter(session), player, type, msg)) {
          return;
        }
        return;
      }

      // Player Mafia & Werewolf actions
      if (conn.role === 'player' && conn.playerId && session.mode === 'mafia_werewolf' && session.mafiaWerewolf) {
        if (handleMafiaPlayerAction(makeMafiaAdapter(session), conn.playerId, type, msg)) {
          return;
        }
        return;
      }

      // Player Scattergories actions
      if (conn.role === 'player' && conn.playerId && session.mode === 'scattergories' && session.scattergories) {
        if (handleScattergoriesPlayerAction(makeScattergoriesAdapter(session), conn.playerId, type, msg)) {
          return;
        }
        return;
      }

      // All remaining actions require host role
      if (conn.role !== 'host') return;

      if (session.mode === 'deal_or_no_deal' && session.dealOrNoDeal) {
        if (handleDondHostAction(makeDondAdapter(session), type, msg)) {
          return;
        }
      }

      if (session.mode === 'smarter_5th_grader' && session.smarter5th) {
        if (handleSmarter5thHostAction(makeSmarter5thAdapter(session), type, msg)) {
          return;
        }
      }

      if (session.mode === 'mafia_werewolf' && session.mafiaWerewolf) {
        if (handleMafiaHostAction(makeMafiaAdapter(session), type, msg)) {
          return;
        }
      }

      if (session.mode === 'scattergories' && session.scattergories) {
        if (handleScattergoriesHostAction(makeScattergoriesAdapter(session), type, msg)) {
          return;
        }
      }

      switch (type) {
        case 'host:assign_player_team': {
          const playerId = String(msg.playerId || '');
          const team = (msg.team === 'A' || msg.team === 'B' ? msg.team : null) as 'A' | 'B' | null;
          const player = session.players.find((p) => p.id === playerId);
          if (player) {
            player.team = team;
            broadcastSession(session);
          }
          break;
        }

        case 'host:kick_player': {
          const playerId = String(msg.playerId || '');
          session.players = session.players.filter((p) => p.id !== playerId);
          session.bingo?.playerCards.delete(playerId);
          if (session.mafiaWerewolf && session.phase === 'lobby') {
            delete session.mafiaWerewolf.playerStates[playerId];
          }
          if (session.scattergories && session.phase === 'lobby') {
            delete session.scattergories.playerRound[playerId];
          }
          const conns = sessionClients.get(session.pin);
          if (conns) {
            for (const c of conns) {
              if (c.playerId === playerId && c.ws.readyState === WebSocket.OPEN) {
                c.ws.send(JSON.stringify({ type: 'kicked', error: 'You were removed by the host.' }));
                c.ws.close();
              }
            }
          }
          broadcastSession(session);
          break;
        }

        case 'host:add_player': {
          const rawName = String(msg.name || '').trim();
          const rawNames = Array.isArray(msg.names)
            ? (msg.names as unknown[]).map((n) => String(n || '').trim())
            : rawName
              ? rawName.split(',').map((s) => s.trim())
              : [];
          const cleanNames = rawNames.filter(Boolean).map((n) => n.slice(0, 28));
          if (cleanNames.length === 0) break;
          for (const cleanName of cleanNames) {
            const countA = session.players.filter((p) => p.team === 'A').length;
            const countB = session.players.filter((p) => p.team === 'B').length;
            const autoTeam: 'A' | 'B' | null =
              session.mode === 'family_feud' ? (countA <= countB ? 'A' : 'B') : null;
            const newId = `p_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 6)}`;
            const newPlayer: LivePlayer = {
              id: newId,
              name: cleanName,
              team: autoTeam,
              score: 0,
              connected: true,
              joinedAt: Date.now(),
            };
            session.players.push(newPlayer);
            if (session.mode === 'bingo' && session.bingo) {
              assignUniqueBingoCard(session, newId, cleanName);
            }
            if (session.mode === 'smarter_5th_grader' && session.smarter5th) {
              ensureSmarter5thPlayerInit(makeSmarter5thAdapter(session), newPlayer);
            }
            if (session.mode === 'mafia_werewolf' && session.mafiaWerewolf) {
              ensureMafiaPlayerInit(makeMafiaAdapter(session), newPlayer);
            }
            if (session.mode === 'scattergories' && session.scattergories) {
              ensureScattergoriesPlayerInit(makeScattergoriesAdapter(session), newPlayer);
            }
          }
          broadcastSession(session);
          break;
        }

        case 'host:rename_player': {
          const targetId = String(msg.playerId || '');
          const nextName = String(msg.name || '').trim().slice(0, 28);
          if (!targetId || !nextName) break;
          const player = session.players.find((p) => p.id === targetId);
          if (player) {
            player.name = nextName;
            broadcastSession(session);
          }
          break;
        }

        case 'host:update_team_names': {
          const nameA = String(msg.A || '').trim();
          const nameB = String(msg.B || '').trim();
          if (nameA) session.teamNames.A = nameA.slice(0, 28);
          if (nameB) session.teamNames.B = nameB.slice(0, 28);
          broadcastSession(session);
          break;
        }

        case 'host:adjust_player_score': {
          const playerId = String(msg.playerId || '');
          const delta = Number(msg.delta || 0);
          const player = session.players.find((p) => p.id === playerId);
          if (player && Number.isFinite(delta)) {
            player.score += Math.round(delta);
            broadcastSession(session);
          }
          break;
        }

        case 'host:adjust_team_score': {
          const team = msg.team === 'B' ? 'B' : 'A';
          const delta = Number(msg.delta || 0);
          if (Number.isFinite(delta)) {
            session.teamScores[team] += Math.round(delta);
            broadcastSession(session);
          }
          break;
        }

        case 'host:start_game': {
          if (session.mode === 'jeopardy') {
            session.phase = 'jeopardy_board';
          } else if (session.mode === 'family_feud' && session.familyFeud) {
            const ff = session.familyFeud;
            ff.currentRoundIndex = 0;
            ff.revealedTileIds.clear();
            ff.potScore = 0;
            ff.strikes = 0;
            ff.controllingTeam = null;
            ff.faceOffBuzzerOpen = true;
            ff.faceOffWinnerId = null;
            ff.faceOffWinnerTeam = null;
            ff.faceOffParticipants = { A: null, B: null };
            ff.faceOffStage = 'waiting_buzz';
            ff.faceOffAttempts = [];
            ff.faceOffActiveTeam = null;
            ff.stealAttempted = false;
            ff.roundWinnerTeam = null;
            ff.timerEndsAt = null;
            ff.timerDurationSec = 0;
            session.phase = 'feud_faceoff';
          } else if (session.mode === 'millionaire' && session.millionaire) {
            const m = session.millionaire;
            m.currentQuestionIndex = 0;
            m.eliminatedIndices = [];
            m.lockedOptionIndex = null;
            m.resultRevealed = false;
            m.outcome = 'none';
            m.currentWinnings = 0;
            m.fastestFingerOpen = false;
            m.fastestFingerWinnerId = null;
            if (!m.hotSeatPlayerId && session.players.length > 0) {
              m.hotSeatPlayerId = session.players[0].id;
            }
            if (m.game.settings.questionTimerSec > 0) {
              const dur = m.game.settings.questionTimerSec;
              m.questionTimerEndsAt = Date.now() + dur * 1000;
            }
            session.phase = 'millionaire_hot_seat';
          } else if (session.mode === 'the_floor' && session.theFloor) {
            session.phase = 'floor_grid';
          } else if (session.mode === 'bingo' && session.bingo) {
            startBingoRound(session, 0);
          } else if (session.mode === 'deal_or_no_deal' && session.dealOrNoDeal) {
            startDondGame(makeDondAdapter(session));
            break;
          } else if (session.mode === 'smarter_5th_grader' && session.smarter5th) {
            startSmarter5thGame(makeSmarter5thAdapter(session));
            break;
          } else if (session.mode === 'mafia_werewolf' && session.mafiaWerewolf) {
            startMafiaGame(makeMafiaAdapter(session));
            break;
          } else if (session.mode === 'scattergories' && session.scattergories) {
            startScattergoriesGame(makeScattergoriesAdapter(session));
            break;
          }
          broadcastSession(session);
          break;
        }

        case 'host:sync_how_to_play': {
          session.howToPlaySync = {
            open: Boolean(msg.open),
            playing: Boolean(msg.playing),
            slideIndex: Math.max(0, Number(msg.slideIndex || 0)),
          };
          broadcastSession(session);
          break;
        }

        case 'host:trigger_sfx': {
          const effect = String(msg.effect || 'applause') as SoundEffectName;
          const confetti = Boolean(msg.confetti);
          triggerCue(session, effect, confetti);
          broadcastSession(session);
          break;
        }

        // --- JEOPARDY HOST ACTIONS ---
        case 'host:select_clue': {
          const j = session.jeopardy;
          if (!j) break;
          const clueId = String(msg.clueId || '');
          const clue = j.clueMap.get(clueId);
          if (!clue || j.revealedClueIds.has(clueId)) break;

          clearSessionTimer(session);
          j.activeClueId = clueId;
          j.answerRevealed = false;
          j.activeRespondentId = null;
          j.attemptedPlayerIds.clear();
          j.stealWindowOpen = false;
          j.stealsRemaining = j.game.settings.maxStealsPerQuestion;
          j.lastOutcome = null;

          if (clue.isDailyDouble) {
            j.buzzerOpen = false;
            j.wagerAmount = clue.value;
            j.timerEndsAt = null;
            session.phase = 'jeopardy_daily_double';
            triggerCue(session, 'daily_double');
          } else {
            j.wagerAmount = clue.value;
            j.buzzerOpen = true;
            session.phase = 'jeopardy_clue';
            const dur = j.game.settings.buzzerTimerSec;
            j.timerDurationSec = dur;
            j.timerEndsAt = Date.now() + dur * 1000;
            scheduleSessionTimer(session, dur, () => handleJeopardyBuzzerTimeout(session));
          }
          broadcastSession(session);
          break;
        }

        case 'host:set_daily_double_wager': {
          const j = session.jeopardy;
          if (!j || !j.activeClueId) break;
          const wager = Math.max(100, Math.round(Number(msg.wager || 200)));
          const playerId = String(msg.playerId || '');
          j.wagerAmount = wager;
          j.activeRespondentId = playerId || null;
          j.buzzerOpen = false;
          session.phase = 'jeopardy_clue';
          const dur = j.game.settings.answerTimerSec;
          j.timerDurationSec = dur;
          j.timerEndsAt = Date.now() + dur * 1000;
          scheduleSessionTimer(session, dur, () => handleJeopardyAnswerTimeout(session));
          broadcastSession(session);
          break;
        }

        case 'host:open_buzzer': {
          const j = session.jeopardy;
          if (!j || !j.activeClueId) break;
          j.activeRespondentId = null;
          j.buzzerOpen = true;
          const dur = j.stealWindowOpen ? j.game.settings.stealTimerSec : j.game.settings.buzzerTimerSec;
          j.timerDurationSec = dur;
          j.timerEndsAt = Date.now() + dur * 1000;
          scheduleSessionTimer(session, dur, () => handleJeopardyBuzzerTimeout(session));
          broadcastSession(session);
          break;
        }

        case 'host:judge_jeopardy': {
          const j = session.jeopardy;
          if (!j || !j.activeClueId) break;
          const clue = j.clueMap.get(j.activeClueId);
          const respondentId = String(msg.playerId || j.activeRespondentId || '');
          const player = session.players.find((p) => p.id === respondentId);
          if (!clue || !player) break;

          clearSessionTimer(session);
          const correct = Boolean(msg.correct);
          const points = clue.isDailyDouble ? j.wagerAmount : clue.value;

          if (correct) {
            player.score += points;
            j.answerRevealed = true;
            j.buzzerOpen = false;
            j.stealWindowOpen = false;
            j.activeRespondentId = null;
            j.timerEndsAt = null;
            j.lastOutcome = {
              correct: true,
              playerName: player.name,
              delta: points,
              timestamp: Date.now(),
            };
            triggerCue(session, 'correct', true);
          } else {
            player.score -= points;
            j.attemptedPlayerIds.add(player.id);
            j.activeRespondentId = null;
            j.timerEndsAt = null;
            j.lastOutcome = {
              correct: false,
              playerName: player.name,
              delta: -points,
              timestamp: Date.now(),
            };
            triggerCue(session, 'wrong');

            if (!clue.isDailyDouble && (j.stealsRemaining === -1 || j.stealsRemaining > 0)) {
              if (j.stealsRemaining > 0) j.stealsRemaining -= 1;
              j.stealWindowOpen = true;
              j.buzzerOpen = true;
              const dur = j.game.settings.stealTimerSec;
              j.timerDurationSec = dur;
              j.timerEndsAt = Date.now() + dur * 1000;
              scheduleSessionTimer(session, dur, () => handleJeopardyBuzzerTimeout(session));
            } else {
              j.buzzerOpen = false;
              j.stealWindowOpen = false;
            }
          }
          broadcastSession(session);
          break;
        }

        case 'host:reveal_jeopardy_answer': {
          const j = session.jeopardy;
          if (!j || !j.activeClueId) break;
          clearSessionTimer(session);
          j.answerRevealed = true;
          j.buzzerOpen = false;
          j.stealWindowOpen = false;
          j.activeRespondentId = null;
          j.timerEndsAt = null;
          triggerCue(session, 'reveal');
          broadcastSession(session);
          break;
        }

        case 'host:return_to_board': {
          const j = session.jeopardy;
          if (!j) break;
          clearSessionTimer(session);
          if (j.activeClueId) {
            j.revealedClueIds.add(j.activeClueId);
          }
          j.activeClueId = null;
          j.answerRevealed = false;
          j.buzzerOpen = false;
          j.activeRespondentId = null;
          j.stealWindowOpen = false;
          j.timerEndsAt = null;
          j.lastOutcome = null;

          if (j.revealedClueIds.size >= j.clueMap.size) {
            session.phase = 'game_over';
            recordMatchToHistory(session);
            triggerCue(session, 'victory', true);
          } else {
            session.phase = 'jeopardy_board';
          }
          broadcastSession(session);
          break;
        }

        // --- FAMILY FEUD HOST ACTIONS ---
        case 'host:feud_set_participant': {
          const ff = session.familyFeud;
          if (!ff || session.phase !== 'feud_faceoff') break;
          const team: 'A' | 'B' = msg.team === 'B' ? 'B' : 'A';
          const pid = String(msg.playerId || '') || null;
          ff.faceOffParticipants[team] = pid;
          broadcastSession(session);
          break;
        }

        case 'host:reset_faceoff_buzzer': {
          const ff = session.familyFeud;
          if (!ff) break;
          clearSessionTimer(session);
          ff.faceOffWinnerId = null;
          ff.faceOffWinnerTeam = null;
          ff.faceOffStage = 'waiting_buzz';
          ff.faceOffAttempts = [];
          ff.faceOffActiveTeam = null;
          ff.faceOffBuzzerOpen = true;
          ff.timerEndsAt = null;
          broadcastSession(session);
          break;
        }

        case 'host:feud_faceoff_ready_decision': {
          const ff = session.familyFeud;
          if (!ff) break;
          clearSessionTimer(session);
          ff.faceOffBuzzerOpen = false;
          ff.faceOffStage = 'resolved';
          ff.timerEndsAt = null;
          session.phase = 'feud_play_or_pass';
          broadcastSession(session);
          break;
        }

        case 'host:set_feud_decision': {
          const ff = session.familyFeud;
          if (!ff) break;
          clearSessionTimer(session);
          const team = msg.team === 'B' ? 'B' : 'A';
          const decision = msg.decision === 'pass' ? 'pass' : 'play';
          ff.controllingTeam = decision === 'play' ? team : team === 'A' ? 'B' : 'A';
          ff.faceOffBuzzerOpen = false;
          ff.strikes = 0;
          ff.timerEndsAt = null;
          session.phase = 'feud_play';
          broadcastSession(session);
          break;
        }

        case 'host:reveal_feud_tile': {
          const ff = session.familyFeud;
          if (!ff) break;
          const tileId = String(msg.tileId || '');
          const round = ff.game.rounds[ff.currentRoundIndex];
          if (!round) break;
          const tileIdx = round.answers.findIndex((a) => a.id === tileId);
          const ans = tileIdx >= 0 ? round.answers[tileIdx] : undefined;
          if (!ans || ff.revealedTileIds.has(tileId)) break;

          ff.revealedTileIds.add(tileId);
          const pointsEarned = ans.points * round.multiplier;
          if (!ff.roundWinnerTeam) {
            ff.potScore += pointsEarned;
          }
          triggerCue(session, 'reveal');

          // Face-Off Logic: Rank #1 wins immediately; non-#1 gives opposing initial participant a second chance!
          if (session.phase === 'feud_faceoff') {
            const rank = tileIdx + 1;
            const actorTeam: 'A' | 'B' =
              ff.faceOffActiveTeam || ff.faceOffWinnerTeam || 'A';
            const actorId =
              ff.faceOffParticipants[actorTeam] || ff.faceOffWinnerId || '';
            const actorName =
              session.players.find((p) => p.id === actorId)?.name ||
              session.teamNames[actorTeam];

            ff.faceOffAttempts.push({
              team: actorTeam,
              playerId: actorId,
              playerName: actorName,
              tileIndex: rank,
              points: pointsEarned,
            });

            if (ff.faceOffAttempts.length === 1) {
              if (rank === 1) {
                ff.faceOffStage = 'resolved';
                ff.faceOffWinnerTeam = actorTeam;
                ff.faceOffWinnerId = actorId || null;
                session.phase = 'feud_play_or_pass';
              } else {
                const opposingTeam: 'A' | 'B' = actorTeam === 'A' ? 'B' : 'A';
                ff.faceOffStage = 'second_chance';
                ff.faceOffBuzzerOpen = false;
                ff.faceOffActiveTeam = opposingTeam;
                ff.faceOffWinnerId = ff.faceOffParticipants[opposingTeam] || null;
              }
            } else {
              const first = ff.faceOffAttempts[0];
              const winnerTeam: 'A' | 'B' =
                pointsEarned > first.points ? actorTeam : first.team;
              ff.faceOffStage = 'resolved';
              ff.faceOffWinnerTeam = winnerTeam;
              ff.faceOffWinnerId = ff.faceOffParticipants[winnerTeam] || null;
              session.phase = 'feud_play_or_pass';
            }
          }

          // Auto-award if all tiles revealed during feud_play (NO timers!)
          if (
            session.phase === 'feud_play' &&
            ff.revealedTileIds.size >= round.answers.length &&
            ff.controllingTeam
          ) {
            clearSessionTimer(session);
            ff.timerEndsAt = null;
            session.teamScores[ff.controllingTeam] += ff.potScore;
            ff.roundWinnerTeam = ff.controllingTeam;
            session.phase = 'feud_round_end';
            triggerCue(session, 'applause', true);
          }

          broadcastSession(session);
          break;
        }

        case 'host:add_feud_strike': {
          const ff = session.familyFeud;
          if (!ff) break;
          ff.strikeFlashNonce += 1;
          triggerCue(session, 'strike');

          if (session.phase === 'feud_faceoff') {
            const actorTeam: 'A' | 'B' =
              ff.faceOffActiveTeam || ff.faceOffWinnerTeam || 'A';
            const actorId =
              ff.faceOffParticipants[actorTeam] || ff.faceOffWinnerId || '';
            const actorName =
              session.players.find((p) => p.id === actorId)?.name ||
              session.teamNames[actorTeam];

            ff.faceOffAttempts.push({
              team: actorTeam,
              playerId: actorId,
              playerName: actorName,
              tileIndex: null,
              points: 0,
            });

            if (ff.faceOffAttempts.length === 1) {
              const opposingTeam: 'A' | 'B' = actorTeam === 'A' ? 'B' : 'A';
              ff.faceOffStage = 'second_chance';
              ff.faceOffBuzzerOpen = false;
              ff.faceOffActiveTeam = opposingTeam;
              ff.faceOffWinnerId = ff.faceOffParticipants[opposingTeam] || null;
            } else {
              const first = ff.faceOffAttempts[0];
              if (first.points > 0) {
                ff.faceOffStage = 'resolved';
                ff.faceOffWinnerTeam = first.team;
                ff.faceOffWinnerId = ff.faceOffParticipants[first.team] || null;
                session.phase = 'feud_play_or_pass';
              } else {
                // Both missed — open buzzer again for the two initial participants
                ff.faceOffAttempts = [];
                ff.faceOffStage = 'waiting_buzz';
                ff.faceOffWinnerId = null;
                ff.faceOffWinnerTeam = null;
                ff.faceOffActiveTeam = null;
                ff.faceOffBuzzerOpen = true;
              }
            }
          } else if (session.phase === 'feud_play') {
            ff.strikes = Math.min(3, ff.strikes + 1);
            ff.timerEndsAt = null;
            if (ff.strikes >= 3) {
              clearSessionTimer(session);
              session.phase = 'feud_steal';
            }
          }
          broadcastSession(session);
          break;
        }

        case 'host:resolve_feud_steal': {
          const ff = session.familyFeud;
          if (!ff || !ff.controllingTeam) break;
          clearSessionTimer(session);
          ff.timerEndsAt = null;
          ff.stealAttempted = true;
          const success = Boolean(msg.success);
          const stealingTeam: 'A' | 'B' = ff.controllingTeam === 'A' ? 'B' : 'A';
          const winnerTeam: 'A' | 'B' = success ? stealingTeam : ff.controllingTeam;

          session.teamScores[winnerTeam] += ff.potScore;
          ff.roundWinnerTeam = winnerTeam;
          session.phase = 'feud_round_end';
          triggerCue(session, success ? 'applause' : 'sad_trombone', success);
          broadcastSession(session);
          break;
        }

        case 'host:award_feud_pot': {
          const ff = session.familyFeud;
          if (!ff) break;
          clearSessionTimer(session);
          ff.timerEndsAt = null;
          const team: 'A' | 'B' = msg.team === 'B' ? 'B' : 'A';
          session.teamScores[team] += ff.potScore;
          ff.roundWinnerTeam = team;
          session.phase = 'feud_round_end';
          triggerCue(session, 'applause', true);
          broadcastSession(session);
          break;
        }

        case 'host:feud_end_round': {
          const ff = session.familyFeud;
          if (!ff) break;
          clearSessionTimer(session);
          ff.timerEndsAt = null;
          ff.faceOffBuzzerOpen = false;
          if (ff.potScore > 0) {
            const winnerTeam: 'A' | 'B' =
              ff.controllingTeam || ff.faceOffWinnerTeam || 'A';
            session.teamScores[winnerTeam] += ff.potScore;
            ff.roundWinnerTeam = winnerTeam;
          } else {
            ff.roundWinnerTeam = ff.controllingTeam || ff.faceOffWinnerTeam || null;
          }
          session.phase = 'feud_round_end';
          triggerCue(session, 'reveal');
          broadcastSession(session);
          break;
        }

        case 'host:next_feud_round': {
          const ff = session.familyFeud;
          if (!ff) break;
          clearSessionTimer(session);
          const nextIndex = ff.currentRoundIndex + 1;
          if (nextIndex < ff.game.rounds.length) {
            ff.currentRoundIndex = nextIndex;
            ff.revealedTileIds.clear();
            ff.potScore = 0;
            ff.strikes = 0;
            ff.controllingTeam = null;
            ff.faceOffBuzzerOpen = true;
            ff.faceOffWinnerId = null;
            ff.faceOffWinnerTeam = null;
            ff.faceOffParticipants = { A: null, B: null };
            ff.faceOffStage = 'waiting_buzz';
            ff.faceOffAttempts = [];
            ff.faceOffActiveTeam = null;
            ff.stealAttempted = false;
            ff.roundWinnerTeam = null;
            ff.timerEndsAt = null;
            ff.timerDurationSec = 0;
            session.phase = 'feud_faceoff';
          } else if (ff.game.settings.fastMoneyEnabled && ff.fastMoney) {
            const qualifyingTeam: 'A' | 'B' =
              session.teamScores.A >= session.teamScores.B ? 'A' : 'B';
            ff.fastMoney = {
              phase: 'voting',
              qualifyingTeam,
              candidateVotes: {},
              player1Id: null,
              player2Id: null,
              activePlayerSlot: 1,
              player1Name: 'Finalist 1',
              player2Name: 'Finalist 2',
              hidePlayer1FromProjector: true,
              timerRunning: false,
              timerRemainingMs: ff.game.settings.fastMoneyTimer1Sec * 1000,
              timerEndsAt: null,
              timerDurationSec: ff.game.settings.fastMoneyTimer1Sec,
              activePromptIndex: 0,
              passedPromptIndices: [],
              completedPromptIndices: [],
              revealCursor: 0,
              entries: ff.game.fastMoneyPrompts.slice(0, 5).map((p) => ({
                promptId: p.id,
                prompt: p.prompt,
                answer1: '',
                points1: 0,
                revealed1: false,
                answer2: '',
                points2: 0,
                revealed2: false,
              })),
              bonusAwarded: false,
            };
            session.phase = 'feud_fast_money';
            ff.timerEndsAt = null;
            triggerCue(session, 'daily_double');
          } else {
            session.phase = 'game_over';
            recordMatchToHistory(session);
            triggerCue(session, 'victory', true);
          }
          broadcastSession(session);
          break;
        }

        case 'host:feud_fm_lock_finalists': {
          const ff = session.familyFeud;
          if (!ff || !ff.fastMoney) break;
          const fm = ff.fastMoney;
          const teamPlayers = session.players.filter(
            (p) => (p.team || 'A') === fm.qualifyingTeam
          );

          // Tally candidate votes if player1Id/player2Id not explicitly passed
          let p1Id = typeof msg.player1Id === 'string' && msg.player1Id ? msg.player1Id : null;
          let p2Id = typeof msg.player2Id === 'string' && msg.player2Id ? msg.player2Id : null;

          if (!p1Id || !p2Id) {
            const tally = new Map<string, number>();
            for (const p of teamPlayers) tally.set(p.id, 0);
            for (const cid of Object.values(fm.candidateVotes)) {
              if (tally.has(cid)) tally.set(cid, (tally.get(cid) || 0) + 1);
            }
            const ranked = [...teamPlayers].sort(
              (a, b) => (tally.get(b.id) || 0) - (tally.get(a.id) || 0)
            );
            if (!p1Id && ranked[0]) p1Id = ranked[0].id;
            if (!p2Id && ranked[1]) p2Id = ranked[1].id;
            if (!p2Id && ranked[0]) p2Id = ranked[0].id;
          }

          const p1Obj = session.players.find((p) => p.id === p1Id);
          const p2Obj = session.players.find((p) => p.id === p2Id);

          fm.player1Id = p1Id;
          fm.player2Id = p2Id;
          fm.player1Name =
            (typeof msg.player1Name === 'string' && msg.player1Name.trim()) ||
            p1Obj?.name ||
            'Finalist 1';
          fm.player2Name =
            (typeof msg.player2Name === 'string' && msg.player2Name.trim()) ||
            p2Obj?.name ||
            'Finalist 2';
          fm.phase = 'p1_playing';
          fm.activePlayerSlot = 1;
          fm.activePromptIndex = 0;
          fm.passedPromptIndices = [];
          fm.completedPromptIndices = [];
          fm.revealCursor = 0;
          const sec = ff.game.settings.fastMoneyTimer1Sec;
          fm.timerDurationSec = sec;
          fm.timerRemainingMs = sec * 1000;
          startFastMoneyActiveTimer(session);
          triggerCue(session, 'reveal');
          broadcastSession(session);
          break;
        }

        case 'host:feud_fm_reveal_next': {
          const ff = session.familyFeud;
          if (!ff || !ff.fastMoney) break;
          const fm = ff.fastMoney;
          const totalSlots = fm.entries.length * 2;
          if (fm.revealCursor >= totalSlots) break;

          const cur = fm.revealCursor;
          const isSlot1 = cur < fm.entries.length;
          const rowIdx = isSlot1 ? cur : cur - fm.entries.length;
          const entry = fm.entries[rowIdx];
          if (entry) {
            if (isSlot1) {
              fm.hidePlayer1FromProjector = false;
              entry.revealed1 = true;
              triggerCue(session, entry.points1 > 0 ? 'correct' : 'wrong');
            } else {
              entry.revealed2 = true;
              triggerCue(session, entry.points2 > 0 ? 'correct' : 'wrong');
            }
          }
          fm.revealCursor = cur + 1;
          if (fm.revealCursor >= totalSlots) {
            const total = fm.entries.reduce(
              (acc, e) => acc + (e.revealed1 ? e.points1 : 0) + (e.revealed2 ? e.points2 : 0),
              0
            );
            if (total >= ff.game.settings.fastMoneyTargetScore) {
              triggerCue(session, 'victory', true);
            }
          }
          broadcastSession(session);
          break;
        }

        case 'host:fast_money_setup': {
          const ff = session.familyFeud;
          if (!ff || !ff.fastMoney) break;
          if (typeof msg.player1Name === 'string') {
            ff.fastMoney.player1Name = msg.player1Name.trim() || 'Finalist 1';
          }
          if (typeof msg.player2Name === 'string') {
            ff.fastMoney.player2Name = msg.player2Name.trim() || 'Finalist 2';
          }
          if (typeof msg.hidePlayer1FromProjector === 'boolean') {
            ff.fastMoney.hidePlayer1FromProjector = msg.hidePlayer1FromProjector;
          }
          if (msg.activePlayerSlot === 1 || msg.activePlayerSlot === 2) {
            ff.fastMoney.activePlayerSlot = msg.activePlayerSlot;
            ff.fastMoney.phase = msg.activePlayerSlot === 1 ? 'p1_playing' : 'p2_playing';
            const sec =
              msg.activePlayerSlot === 1
                ? ff.game.settings.fastMoneyTimer1Sec
                : ff.game.settings.fastMoneyTimer2Sec;
            ff.fastMoney.timerRunning = false;
            ff.fastMoney.timerEndsAt = null;
            ff.fastMoney.timerDurationSec = sec;
            ff.fastMoney.timerRemainingMs = sec * 1000;
          }
          broadcastSession(session);
          break;
        }

        case 'host:fast_money_timer': {
          const ff = session.familyFeud;
          if (!ff || !ff.fastMoney) break;
          const fm = ff.fastMoney;
          const action = String(msg.action || 'start');
          clearSessionTimer(session);
          if (action === 'start') {
            startFastMoneyActiveTimer(session);
          } else if (action === 'pause') {
            fm.timerRemainingMs = fm.timerEndsAt ? Math.max(0, fm.timerEndsAt - Date.now()) : fm.timerRemainingMs;
            fm.timerRunning = false;
            fm.timerEndsAt = null;
          } else if (action === 'reset') {
            const sec =
              fm.activePlayerSlot === 1
                ? ff.game.settings.fastMoneyTimer1Sec
                : ff.game.settings.fastMoneyTimer2Sec;
            fm.timerDurationSec = sec;
            fm.timerRemainingMs = sec * 1000;
            fm.timerRunning = false;
            fm.timerEndsAt = null;
          }
          broadcastSession(session);
          break;
        }

        case 'host:fast_money_entry': {
          const ff = session.familyFeud;
          if (!ff || !ff.fastMoney) break;
          const idx = Number(msg.promptIndex);
          const slot = msg.slot === 2 ? 2 : 1;
          const entry = ff.fastMoney.entries[idx];
          if (!entry) break;
          if (slot === 1) {
            if (typeof msg.answer === 'string') entry.answer1 = msg.answer;
            if (typeof msg.points === 'number') entry.points1 = Math.max(0, Math.round(msg.points));
            if (typeof msg.revealed === 'boolean') {
              if (msg.revealed && !entry.revealed1) triggerCue(session, 'reveal');
              entry.revealed1 = msg.revealed;
            }
          } else {
            if (typeof msg.answer === 'string') entry.answer2 = msg.answer;
            if (typeof msg.points === 'number') entry.points2 = Math.max(0, Math.round(msg.points));
            if (typeof msg.revealed === 'boolean') {
              if (msg.revealed && !entry.revealed2) triggerCue(session, 'reveal');
              entry.revealed2 = msg.revealed;
            }
          }
          broadcastSession(session);
          break;
        }

        case 'host:fast_money_finish': {
          const ff = session.familyFeud;
          if (!ff || !ff.fastMoney) break;
          clearSessionTimer(session);
          const total = ff.fastMoney.entries.reduce(
            (acc, e) => acc + (e.revealed1 ? e.points1 : 0) + (e.revealed2 ? e.points2 : 0),
            0
          );
          if (total >= ff.game.settings.fastMoneyTargetScore && !ff.fastMoney.bonusAwarded) {
            ff.fastMoney.bonusAwarded = true;
            session.teamScores[ff.fastMoney.qualifyingTeam] +=
              ff.game.settings.fastMoneyBonusAmount;
            triggerCue(session, 'victory', true);
          } else {
            triggerCue(session, 'applause');
          }
          ff.fastMoney.phase = 'complete';
          session.phase = 'game_over';
          recordMatchToHistory(session);
          broadcastSession(session);
          break;
        }

        // --- MILLIONAIRE HOST ACTIONS ---
        case 'host:millionaire_select_hot_seat': {
          const m = session.millionaire;
          if (!m) break;
          const pid = String(msg.playerId || '');
          m.hotSeatPlayerId = pid || null;
          m.fastestFingerOpen = false;
          m.fastestFingerWinnerId = null;
          broadcastSession(session);
          break;
        }

        case 'host:millionaire_open_fastest_finger': {
          const m = session.millionaire;
          if (!m) break;
          m.fastestFingerWinnerId = null;
          m.fastestFingerOpen = true;
          triggerCue(session, 'daily_double');
          broadcastSession(session);
          break;
        }

        case 'host:millionaire_lock_answer': {
          const m = session.millionaire;
          if (!m || m.resultRevealed) break;
          const optIdx = Number(msg.optionIndex);
          if (optIdx < 0 || optIdx > 3 || m.eliminatedIndices.includes(optIdx)) break;
          m.lockedOptionIndex = optIdx;
          triggerCue(session, 'final_answer');
          broadcastSession(session);
          break;
        }

        case 'host:millionaire_reveal_result': {
          const m = session.millionaire;
          if (!m || m.lockedOptionIndex === null || m.resultRevealed) break;
          const q = m.game.questions[m.currentQuestionIndex];
          if (!q) break;
          clearSessionTimer(session);
          m.questionTimerEndsAt = null;
          m.phoneFriendEndsAt = null;
          if (m.audiencePoll) m.audiencePoll.open = false;

          m.resultRevealed = true;
          const hotPlayer = session.players.find((p) => p.id === m.hotSeatPlayerId);

          if (m.lockedOptionIndex === q.correctIndex) {
            const prize = m.game.settings.ladder[m.currentQuestionIndex] || 1000;
            m.currentWinnings = prize;
            if (hotPlayer) {
              hotPlayer.score = Math.max(hotPlayer.score, prize);
            }
            const isTop = m.currentQuestionIndex >= m.game.questions.length - 1;
            m.outcome = isTop ? 'millionaire' : 'correct';
            if (isTop && hotPlayer) {
              m.completedRuns.push({
                playerId: hotPlayer.id,
                playerName: hotPlayer.name,
                winnings: prize,
                reachedQuestion: m.currentQuestionIndex + 1,
                outcome: 'millionaire',
              });
            }
            triggerCue(session, isTop ? 'victory' : 'correct', isTop || m.game.settings.safeHavenIndices.includes(m.currentQuestionIndex));
          } else {
            // Drop back to last passed Safe Haven
            let safeWinnings = 0;
            for (const sIdx of m.game.settings.safeHavenIndices) {
              if (m.currentQuestionIndex > sIdx && m.game.settings.ladder[sIdx] !== undefined) {
                safeWinnings = Math.max(safeWinnings, m.game.settings.ladder[sIdx]);
              }
            }
            m.currentWinnings = safeWinnings;
            m.outcome = 'wrong';
            if (hotPlayer) {
              hotPlayer.score = Math.max(hotPlayer.score, safeWinnings);
              m.completedRuns.push({
                playerId: hotPlayer.id,
                playerName: hotPlayer.name,
                winnings: safeWinnings,
                reachedQuestion: m.currentQuestionIndex + 1,
                outcome: 'wrong',
              });
            }
            triggerCue(session, safeWinnings > 0 ? 'wrong' : 'sad_trombone');
          }
          broadcastSession(session);
          break;
        }

        case 'host:millionaire_next_question': {
          const m = session.millionaire;
          if (!m) break;
          if (m.currentQuestionIndex + 1 >= m.game.questions.length) {
            session.phase = 'game_over';
            recordMatchToHistory(session);
            triggerCue(session, 'victory', true);
            broadcastSession(session);
            break;
          }
          m.currentQuestionIndex += 1;
          m.eliminatedIndices = [];
          m.lockedOptionIndex = null;
          m.resultRevealed = false;
          m.outcome = 'none';
          m.audiencePoll = null;
          m.phoneFriendEndsAt = null;
          if (m.game.settings.questionTimerSec > 0) {
            const dur = m.game.settings.questionTimerSec;
            m.questionTimerEndsAt = Date.now() + dur * 1000;
          }
          broadcastSession(session);
          break;
        }

        case 'host:millionaire_walk_away':
        case 'host:millionaire_end_round': {
          const m = session.millionaire;
          if (!m || m.resultRevealed) break;
          clearSessionTimer(session);
          m.outcome = 'walked_away';
          m.resultRevealed = true;
          m.phoneFriendEndsAt = null;
          if (m.audiencePoll) m.audiencePoll.open = false;
          const hotPlayer = session.players.find((p) => p.id === m.hotSeatPlayerId);
          if (hotPlayer) {
            hotPlayer.score = Math.max(hotPlayer.score, m.currentWinnings);
            m.completedRuns.push({
              playerId: hotPlayer.id,
              playerName: hotPlayer.name,
              winnings: m.currentWinnings,
              reachedQuestion: m.currentQuestionIndex + 1,
              outcome: 'walked_away',
            });
          }
          triggerCue(session, 'applause', m.currentWinnings > 0);
          broadcastSession(session);
          break;
        }

        case 'host:millionaire_use_lifeline': {
          const m = session.millionaire;
          if (!m || m.resultRevealed || m.lockedOptionIndex !== null) break;
          const lifeline = String(msg.lifeline || '');
          const q = m.game.questions[m.currentQuestionIndex];
          if (!q) break;

          if (lifeline === 'fifty_fifty' && !m.lifelines.fiftyFiftyUsed) {
            m.lifelines.fiftyFiftyUsed = true;
            const wrongIndices = [0, 1, 2, 3].filter((i) => i !== q.correctIndex);
            for (let i = wrongIndices.length - 1; i > 0; i--) {
              const j = Math.floor(Math.random() * (i + 1));
              [wrongIndices[i], wrongIndices[j]] = [wrongIndices[j], wrongIndices[i]];
            }
            m.eliminatedIndices = wrongIndices.slice(0, 2);
            triggerCue(session, 'reveal');
          } else if (lifeline === 'phone_friend' && !m.lifelines.phoneFriendUsed) {
            m.lifelines.phoneFriendUsed = true;
            const dur = m.game.settings.phoneFriendTimerSec || 30;
            m.phoneFriendEndsAt = Date.now() + dur * 1000;
            triggerCue(session, 'daily_double');
            scheduleSessionTimer(session, dur, () => {
              if (session.millionaire) {
                session.millionaire.phoneFriendEndsAt = null;
                triggerCue(session, 'tick');
                broadcastSession(session);
              }
            });
          } else if (lifeline === 'ask_audience' && !m.lifelines.askAudienceUsed) {
            m.lifelines.askAudienceUsed = true;
            const dur = m.game.settings.audiencePollTimerSec || 20;
            m.audiencePoll = {
              open: true,
              votes: [0, 0, 0, 0],
              votedPlayerIds: new Set<string>(),
              endsAt: Date.now() + dur * 1000,
            };
            triggerCue(session, 'reveal');
            scheduleSessionTimer(session, dur, () => {
              if (session.millionaire?.audiencePoll) {
                session.millionaire.audiencePoll.open = false;
                session.millionaire.audiencePoll.endsAt = null;
                broadcastSession(session);
              }
            });
          }
          broadcastSession(session);
          break;
        }

        case 'host:millionaire_close_audience_poll': {
          const m = session.millionaire;
          if (!m || !m.audiencePoll) break;
          clearSessionTimer(session);
          m.audiencePoll.open = false;
          m.audiencePoll.endsAt = null;
          broadcastSession(session);
          break;
        }

        case 'host:millionaire_new_contestant': {
          const m = session.millionaire;
          if (!m) break;
          clearSessionTimer(session);
          m.currentQuestionIndex = 0;
          m.hotSeatPlayerId = typeof msg.playerId === 'string' ? msg.playerId : null;
          m.fastestFingerOpen = false;
          m.fastestFingerWinnerId = null;
          m.eliminatedIndices = [];
          m.lockedOptionIndex = null;
          m.resultRevealed = false;
          m.outcome = 'none';
          m.currentWinnings = 0;
          m.lifelines = {
            fiftyFiftyUsed: false,
            phoneFriendUsed: false,
            askAudienceUsed: false,
          };
          m.audiencePoll = null;
          m.phoneFriendEndsAt = null;
          m.questionTimerEndsAt =
            m.game.settings.questionTimerSec > 0
              ? Date.now() + m.game.settings.questionTimerSec * 1000
              : null;
          broadcastSession(session);
          break;
        }

        // --- THE FLOOR HOST ACTIONS ---
        case 'host:floor_update_settings': {
          const fl = session.theFloor;
          if (!fl) break;
          const clockSec = Number(msg.startingClockSec);
          const penaltySec = Number(msg.passPenaltySec);
          const prize = Number(msg.duelWinPrize);
          if (Number.isFinite(clockSec) && clockSec >= 10 && clockSec <= 180) {
            fl.game.settings.startingClockSec = Math.round(clockSec);
          }
          if (Number.isFinite(penaltySec) && penaltySec >= 1 && penaltySec <= 15) {
            fl.game.settings.passPenaltySec = Math.round(penaltySec);
          }
          if (Number.isFinite(prize) && prize >= 0) {
            fl.game.settings.duelWinPrize = Math.round(prize);
          }
          broadcastSession(session);
          break;
        }

        case 'host:floor_add_category': {
          const fl = session.theFloor;
          if (!fl) break;
          const title = String(msg.title || '').trim();
          const categoryType = String(msg.categoryType || 'custom') as FloorCategoryType;
          const rawItems = Array.isArray(msg.items) ? (msg.items as FloorItem[]) : [];
          if (!title || rawItems.length === 0) break;
          const newCat: InternalFloorCategoryState = {
            id: `live_flcat_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 5)}`,
            title: title.slice(0, 48),
            categoryType,
            items: rawItems
              .map((it, idx) => {
                const img = it.imageUrl ? String(it.imageUrl).trim() : undefined;
                const vCode = it.visualCode ? String(it.visualCode).trim() : categoryType;
                const ans = String(it.answer || '').trim();
                const pr = String(it.prompt || '').trim();
                return {
                  id: it.id || `live_flit_${Date.now().toString(36)}_${idx}`,
                  promptType: it.promptType || (img ? 'image' : 'visual_card'),
                  visualCode: vCode,
                  imageUrl: img,
                  prompt: pr || (img || vCode ? 'Picture prompt' : ''),
                  hint: it.hint ? String(it.hint).trim() : '',
                  answer: ans,
                };
              })
              .filter((it) => Boolean(it.answer && (it.imageUrl || it.visualCode || it.prompt))),
            ownerPlayerId: null,
            ownerName: null,
            conquered: false,
          };
          if (newCat.items.length > 0) {
            fl.categories.push(newCat);
            fl.game.categories.push({
              id: newCat.id,
              title: newCat.title,
              categoryType: newCat.categoryType,
              items: newCat.items,
            });
            triggerCue(session, 'reveal');
            broadcastSession(session);
          }
          break;
        }

        case 'host:floor_open_challenger_buzz': {
          const fl = session.theFloor;
          if (!fl) break;
          fl.challengerBuzzWinner = null;
          fl.challengerBuzzOpen = true;
          triggerCue(session, 'daily_double');
          broadcastSession(session);
          break;
        }

        case 'host:floor_start_duel': {
          const fl = session.theFloor;
          if (!fl) break;
          const categoryId = String(msg.categoryId || '');
          const cat = fl.categories.find((c) => c.id === categoryId) || fl.categories[0];
          if (!cat || cat.items.length === 0) break;

          const overrideClock = Number(msg.startingClockSec);
          const clockSec =
            Number.isFinite(overrideClock) && overrideClock >= 10 && overrideClock <= 180
              ? Math.round(overrideClock)
              : fl.game.settings.startingClockSec || 45;
          fl.game.settings.startingClockSec = clockSec;

          const playerAId = String(msg.playerAId || 'custom_a');
          const playerAName = String(msg.playerAName || 'Challenger').trim().slice(0, 28) || 'Challenger';
          const playerBId = String(msg.playerBId || 'custom_b');
          const playerBName = String(msg.playerBName || 'Defender').trim().slice(0, 28) || 'Defender';

          fl.challengerBuzzOpen = false;
          fl.challengerBuzzWinner = null;
          fl.tickCount = 0;

          const startMs = clockSec * 1000;
          fl.activeDuel = {
            categoryId: cat.id,
            categoryTitle: cat.title,
            categoryType: cat.categoryType,
            playerAId,
            playerAName,
            playerBId,
            playerBName,
            activeTurn: 'A',
            clockAMs: startMs,
            clockBMs: startMs,
            startingClockSec: clockSec,
            lastTickAt: Date.now(),
            paused: false,
            itemsQueue: shuffleFloorItems(cat.items),
            itemCursor: 0,
            lastResolved: null,
            lastPenaltyNonce: 0,
            lastPenaltyTurn: null,
            solvedA: 0,
            solvedB: 0,
            passesA: 0,
            passesB: 0,
            winnerSide: null,
            winnerName: null,
            loserName: null,
          };

          session.phase = 'floor_duel';
          triggerCue(session, 'daily_double');
          startFloorClockLoop(session);
          broadcastSession(session);
          break;
        }

        case 'host:floor_correct': {
          const fl = session.theFloor;
          if (!fl || !fl.activeDuel || fl.activeDuel.winnerSide || session.phase !== 'floor_duel') break;
          const duel = fl.activeDuel;
          if (!duel.paused) {
            const ended = syncFloorDuelClock(session);
            if (ended) break;
          }
          const currentRaw =
            duel.itemsQueue.length > 0
              ? duel.itemsQueue[duel.itemCursor % duel.itemsQueue.length]
              : null;
          if (duel.activeTurn === 'A') {
            duel.solvedA += 1;
            duel.activeTurn = 'B';
          } else {
            duel.solvedB += 1;
            duel.activeTurn = 'A';
          }
          if (currentRaw) {
            duel.lastResolved = {
              text: currentRaw.answer,
              action: 'correct',
              timestamp: Date.now(),
            };
          }
          duel.itemCursor += 1;
          duel.lastTickAt = Date.now();
          triggerCue(session, 'correct');
          broadcastSession(session);
          break;
        }

        case 'host:floor_pass': {
          const fl = session.theFloor;
          if (!fl || !fl.activeDuel || fl.activeDuel.winnerSide || session.phase !== 'floor_duel') break;
          const duel = fl.activeDuel;
          if (!duel.paused) {
            const ended = syncFloorDuelClock(session);
            if (ended) break;
          }
          const penaltySec = fl.game.settings.passPenaltySec || 3;
          const penaltyMs = Math.max(1000, penaltySec * 1000);
          const currentRaw =
            duel.itemsQueue.length > 0
              ? duel.itemsQueue[duel.itemCursor % duel.itemsQueue.length]
              : null;

          duel.lastPenaltyNonce += 1;
          duel.lastPenaltyTurn = duel.activeTurn;
          if (currentRaw) {
            duel.lastResolved = {
              text: `${currentRaw.answer} (Pass -${penaltySec}s)`,
              action: 'pass',
              timestamp: Date.now(),
            };
          }
          triggerCue(session, 'strike');

          if (duel.activeTurn === 'A') {
            duel.passesA += 1;
            duel.clockAMs = Math.max(0, duel.clockAMs - penaltyMs);
            if (duel.clockAMs <= 0) {
              finalizeFloorDuel(session, 'A');
              break;
            }
          } else {
            duel.passesB += 1;
            duel.clockBMs = Math.max(0, duel.clockBMs - penaltyMs);
            if (duel.clockBMs <= 0) {
              finalizeFloorDuel(session, 'B');
              break;
            }
          }
          duel.itemCursor += 1;
          duel.lastTickAt = Date.now();
          broadcastSession(session);
          break;
        }

        case 'host:floor_toggle_pause': {
          const fl = session.theFloor;
          if (!fl || !fl.activeDuel || fl.activeDuel.winnerSide || session.phase !== 'floor_duel') break;
          const duel = fl.activeDuel;
          if (!duel.paused) {
            const ended = syncFloorDuelClock(session);
            if (ended) break;
            duel.paused = true;
          } else {
            duel.paused = false;
            duel.lastTickAt = Date.now();
          }
          broadcastSession(session);
          break;
        }

        case 'host:floor_return_to_grid': {
          const fl = session.theFloor;
          if (!fl) break;
          if (session.floorTickInterval) {
            clearInterval(session.floorTickInterval);
            session.floorTickInterval = undefined;
          }
          fl.activeDuel = null;
          fl.challengerBuzzOpen = false;
          fl.challengerBuzzWinner = null;
          session.phase = 'floor_grid';
          broadcastSession(session);
          break;
        }

        // --- BINGO HOST ACTIONS ---
        case 'host:bingo_update_config': {
          const b = session.bingo;
          if (!b) break;
          if (session.phase !== 'lobby' && session.phase !== 'bingo_round_end') break;
          const validPatterns: BingoPattern[] = [
            'any_line',
            'two_lines',
            'four_corners',
            'x_pattern',
            'plus_pattern',
            'outer_frame',
            'letter_t',
            'letter_l',
            'blackout',
          ];
          if (Array.isArray(msg.rounds) && msg.rounds.length > 0) {
            const cleanedRounds: BingoRoundConfig[] = (msg.rounds as unknown[])
              .slice(0, 10)
              .map((r, idx) => {
                const obj = (r || {}) as Partial<BingoRoundConfig>;
                const pattern = validPatterns.includes(obj.pattern as BingoPattern)
                  ? (obj.pattern as BingoPattern)
                  : 'any_line';
                const prize =
                  Number.isFinite(Number(obj.prize)) && Number(obj.prize) >= 0
                    ? Math.round(Number(obj.prize))
                    : 2000;
                return {
                  roundNumber: idx + 1,
                  pattern,
                  prize,
                };
              });
            if (cleanedRounds.length > 0) {
              b.game.settings.rounds = cleanedRounds;
              if (b.currentRoundIndex >= cleanedRounds.length) {
                b.currentRoundIndex = cleanedRounds.length - 1;
              }
            }
          }
          if (msg.autoDrawSec !== undefined) {
            const sec = Number(msg.autoDrawSec);
            if (Number.isFinite(sec) && (sec === 0 || (sec >= 3 && sec <= 20))) {
              b.game.settings.autoDrawSec = Math.round(sec);
              b.autoDrawActive = b.game.settings.autoDrawSec > 0;
            }
          }
          broadcastSession(session);
          break;
        }

        case 'host:bingo_spin_ball': {
          if (session.mode !== 'bingo' || session.phase !== 'bingo_playing') break;
          drawNextBingoBall(session);
          break;
        }

        case 'host:bingo_set_autodraw': {
          const b = session.bingo;
          if (!b) break;
          if (msg.autoDrawSec !== undefined) {
            const sec = Number(msg.autoDrawSec);
            if (Number.isFinite(sec) && (sec === 0 || (sec >= 3 && sec <= 20))) {
              b.game.settings.autoDrawSec = Math.round(sec);
            }
          }
          const active = Boolean(msg.active);
          if (active && b.game.settings.autoDrawSec <= 0) {
            b.game.settings.autoDrawSec = 5;
          }
          b.autoDrawActive = active;
          if (session.phase === 'bingo_playing' && active) {
            startBingoAutoDrawLoop(session);
          } else {
            stopBingoAutoDraw(session);
          }
          broadcastSession(session);
          break;
        }

        case 'host:bingo_end_round': {
          const b = session.bingo;
          if (!b || session.phase !== 'bingo_playing') break;
          stopBingoAutoDraw(session);
          b.autoDrawActive = false;
          b.lastWinner = null;
          b.falseBingoAlert = null;
          session.phase = 'bingo_round_end';
          triggerCue(session, 'reveal');
          broadcastSession(session);
          break;
        }

        case 'host:bingo_next_round': {
          const b = session.bingo;
          if (!b || session.phase !== 'bingo_round_end') break;
          const nextIdx = b.currentRoundIndex + 1;
          if (nextIdx < b.game.settings.rounds.length) {
            startBingoRound(session, nextIdx);
            broadcastSession(session);
          } else {
            clearSessionTimer(session);
            session.phase = 'game_over';
            recordMatchToHistory(session);
            triggerCue(session, 'victory', true);
            broadcastSession(session);
          }
          break;
        }

        case 'host:end_game': {
          clearSessionTimer(session);
          session.phase = 'game_over';
          recordMatchToHistory(session);
          triggerCue(session, 'victory', true);
          broadcastSession(session);
          break;
        }

        case 'host:close_session': {
          clearSessionTimer(session);
          if (!session.historyRecorded && session.phase !== 'lobby') {
            recordMatchToHistory(session);
          }
          session.sessionClosed = true;
          const conns = sessionClients.get(session.pin);
          if (conns) {
            const payload = JSON.stringify({
              type: 'session_closed',
              message: 'The host has closed this live game session.',
            });
            for (const c of conns) {
              if (c.ws.readyState === WebSocket.OPEN) {
                c.ws.send(payload);
              }
            }
          }
          sessions.delete(session.pin);
          sessionClients.delete(session.pin);
          break;
        }
      }
    });

    ws.on('close', () => {
      if (!conn) return;
      const conns = sessionClients.get(conn.pin);
      if (conns) {
        conns.delete(conn);
      }
      const session = sessions.get(conn.pin);
      if (session && conn.role === 'player' && conn.playerId) {
        const player = session.players.find((p) => p.id === conn!.playerId);
        if (player) {
          player.connected = false;
          broadcastSession(session);
        }
      }
    });
  });

  server.listen(port, '0.0.0.0', () => {
    console.log(`Game Night Live server listening on http://0.0.0.0:${port}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});
