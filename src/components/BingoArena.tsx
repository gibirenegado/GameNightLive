import { useState } from 'react';
import {
  AlertTriangle,
  Award,
  CheckCircle2,
  CircleDot,
  Flag,
  Lock,
  Pause,
  Play,
  RotateCw,
  SkipForward,
  Sparkles,
  Trophy,
  Unlock,
  Users,
} from 'lucide-react';
import type { BingoPattern, BingoRoundConfig, LiveSessionState } from '../types';
import {
  BINGO_PATTERNS,
  BINGO_VARIANTS,
  getBallLabel,
  getBingoPatternMeta,
} from '../utils/bingo';
import { formatPeso } from '../utils/format';
import { BingoBall3D, BingoRoulette3D } from './BingoRoulette3D';

interface BingoPatternDiagramProps {
  pattern: BingoPattern;
  gridSize: 3 | 5;
  size?: 'xs' | 'sm' | 'md';
  light?: boolean;
}

export function BingoPatternDiagram({
  pattern,
  gridSize,
  size = 'sm',
  light = false,
}: BingoPatternDiagramProps) {
  const meta = getBingoPatternMeta(pattern);
  const activeSet = new Set(gridSize === 3 ? meta.previewCells3 : meta.previewCells5);
  const total = gridSize * gridSize;
  const boxSize =
    size === 'xs' ? 'h-2 w-2' : size === 'md' ? 'h-4 w-4' : 'h-2.5 w-2.5';

  return (
    <div
      className={`inline-grid gap-0.5 rounded-md border p-1 ${
        light ? 'border-sky-300 bg-sky-100' : 'border-slate-700 bg-slate-950'
      } ${gridSize === 3 ? 'grid-cols-3' : 'grid-cols-5'}`}
      title={`${meta.label}: ${meta.description}`}
    >
      {Array.from({ length: total }, (_, idx) => {
        const isFree = gridSize === 5 && idx === 12;
        const lit = activeSet.has(idx) || isFree;
        return (
          <span
            key={idx}
            className={`${boxSize} rounded-[2px] ${
              lit
                ? light
                  ? 'bg-sky-600 shadow-sm'
                  : 'bg-amber-400 shadow-[0_0_4px_rgba(251,191,36,0.6)]'
                : light
                  ? 'bg-white border border-sky-200'
                  : 'bg-slate-800'
            }`}
          />
        );
      })}
    </div>
  );
}

interface BingoArenaProps {
  session: LiveSessionState;
  isHost: boolean;
  isProjector?: boolean;
  onSpinBall?: () => void;
  onToggleAutoDraw?: (active: boolean, sec?: number) => void;
  onEndRound?: () => void;
  onNextRound?: () => void;
  onUpdateRoundConfig?: (rounds: BingoRoundConfig[], autoDrawSec?: number) => void;
  onEndMatch?: () => void;
}

export function BingoArena({
  session,
  isHost,
  isProjector = false,
  onSpinBall,
  onToggleAutoDraw,
  onEndRound,
  onNextRound,
  onUpdateRoundConfig,
  onEndMatch,
}: BingoArenaProps) {
  const bingo = session.bingo;
  const [editingNextRound, setEditingNextRound] = useState(false);

  if (!bingo) return null;

  const variantMeta = BINGO_VARIANTS[bingo.variant];
  const patternMeta = getBingoPatternMeta(bingo.currentPattern);
  const drawnSet = new Set(bingo.drawnNumbers);
  const goldenSet = new Set(bingo.goldenNumbers);
  const poolRemaining = bingo.maxNumber - bingo.drawnNumbers.length;
  const colSpan = bingo.maxNumber / bingo.gridSize;
  const hasMoreRounds = bingo.currentRoundIndex + 1 < bingo.totalRounds;
  const nextRoundCfg = hasMoreRounds
    ? bingo.settings.rounds[bingo.currentRoundIndex + 1]
    : null;

  const handleNextRoundPatternChange = (nextPattern: BingoPattern) => {
    if (!onUpdateRoundConfig || !nextRoundCfg) return;
    const updated = bingo.settings.rounds.map((r, idx) =>
      idx === bingo.currentRoundIndex + 1 ? { ...r, pattern: nextPattern } : r
    );
    onUpdateRoundConfig(updated);
  };

  const handleNextRoundPrizeChange = (nextPrize: number) => {
    if (!onUpdateRoundConfig || !nextRoundCfg) return;
    const updated = bingo.settings.rounds.map((r, idx) =>
      idx === bingo.currentRoundIndex + 1
        ? { ...r, prize: Math.max(0, Math.round(nextPrize)) }
        : r
    );
    onUpdateRoundConfig(updated);
  };

  // Dynamic ball size so ALL spilled balls fit visibly inside Projector screen without scrolling
  const projectorBallSizing =
    bingo.drawnNumbers.length > 55
      ? { size: 'h-7 w-7', inner: 'h-4.5 w-4.5', text: 'text-[10px]' }
      : bingo.drawnNumbers.length > 26
        ? { size: 'h-8 w-8', inner: 'h-5 w-5', text: 'text-[11px]' }
        : { size: 'h-10 w-10', inner: 'h-6 w-6', text: 'text-xs' };

  // ROUND END CELEBRATION / HOST-ENDED ROUND + WINNER CARD + CLOSENESS RANKINGS
  if (session.phase === 'bingo_round_end') {
    const winner = bingo.lastWinner;
    const winnerSet = new Set(winner?.winningIndices || []);
    const markedSet = new Set(winner?.markedIndices || []);
    const winPatternMeta = getBingoPatternMeta(winner?.pattern || bingo.currentPattern);

    return (
      <div className={isProjector ? 'h-full flex flex-col gap-3 min-h-0' : 'space-y-6'}>
        {/* Header Celebration or Host Round End Banner */}
        <div
          className={`relative shrink-0 overflow-hidden rounded-2xl border-2 ${
            winner
              ? 'border-amber-400 bg-gradient-to-br from-amber-50 via-white to-emerald-50'
              : 'border-sky-200 bg-white'
          } ${isProjector ? 'px-5 py-3.5' : 'p-6'} shadow-sm`}
        >
          <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-3">
            <div className="space-y-1">
              <div className="flex flex-wrap items-center gap-2 text-xs font-bold uppercase tracking-widest text-amber-700">
                <Trophy className="h-4 w-4" />
                Round {winner ? winner.roundNumber : bingo.currentRoundIndex + 1} of{' '}
                {bingo.totalRounds} Complete · {variantMeta.name}
              </div>
              <h2
                className={`font-display font-black text-slate-900 ${
                  isProjector ? 'text-2xl sm:text-3xl' : 'text-3xl sm:text-4xl'
                }`}
              >
                {winner ? `BINGO! ${winner.playerName} Wins!` : 'Round Ended by Host'}
              </h2>
              <p className="text-xs sm:text-sm text-slate-700">
                {winner ? (
                  <>
                    Completed <span className="font-semibold text-sky-800">{winPatternMeta.label}</span>{' '}
                    in {bingo.drawnNumbers.length} balls drawn ·{' '}
                    <span className="font-mono-num font-bold text-emerald-700">
                      +{formatPeso(winner.prizeAwarded)}
                    </span>
                    {winner.goldenBonusApplied && (
                      <span className="ml-2 inline-flex items-center gap-1 rounded-md bg-amber-400 px-2 py-0.5 text-[11px] font-black uppercase text-slate-950">
                        <Sparkles className="h-3 w-3" />
                        2× Golden Ball Jackpot!
                      </span>
                    )}
                  </>
                ) : (
                  <>
                    Target Pattern was <span className="font-semibold text-sky-800">{winPatternMeta.label}</span>{' '}
                    · {bingo.drawnNumbers.length} balls drawn · Cards unlocked for next round
                  </>
                )}
              </p>
            </div>

            {isHost && (
              <div className="flex flex-wrap items-center gap-2.5">
                {hasMoreRounds ? (
                  <>
                    <button
                      type="button"
                      onClick={() => setEditingNextRound((v) => !v)}
                      className="rounded-xl border border-sky-300 bg-sky-50 px-4 py-2.5 text-xs font-semibold text-slate-800 hover:bg-sky-100 transition cursor-pointer"
                    >
                      {editingNextRound ? 'Done Editing' : 'Edit Next Round Pattern'}
                    </button>
                    <button
                      type="button"
                      onClick={onNextRound}
                      className="inline-flex items-center gap-2 rounded-xl bg-emerald-600 px-5 py-2.5 text-xs sm:text-sm font-black uppercase tracking-wider text-white hover:bg-emerald-700 transition shadow-md cursor-pointer"
                    >
                      <SkipForward className="h-4 w-4" />
                      Start Round {bingo.currentRoundIndex + 2}
                    </button>
                  </>
                ) : (
                  <button
                    type="button"
                    onClick={onNextRound}
                    className="inline-flex items-center gap-2 rounded-xl bg-amber-400 px-5 py-2.5 text-xs sm:text-sm font-black uppercase tracking-wider text-slate-950 hover:bg-amber-300 transition shadow-md cursor-pointer"
                  >
                    <Award className="h-4 w-4" />
                    Finish & Show Final Podium
                  </button>
                )}

                {onEndMatch && (
                  <button
                    type="button"
                    onClick={onEndMatch}
                    className="inline-flex items-center gap-1.5 rounded-xl border border-rose-300 bg-rose-50 px-3.5 py-2.5 text-xs font-bold text-rose-800 hover:bg-rose-100 transition cursor-pointer"
                  >
                    <Flag className="h-3.5 w-3.5" />
                    End Game
                  </button>
                )}
              </div>
            )}
          </div>

          {!isProjector && (
            <div className="mt-3 flex flex-wrap items-center gap-2 rounded-xl border border-emerald-300 bg-emerald-50 px-4 py-2 text-xs text-emerald-900">
              <Unlock className="h-4 w-4 text-emerald-700 shrink-0" />
              <span>
                Cards are now <strong>unlocked</strong> — players can shuffle a new card or enter a saved Card Code on their phones before the next round starts.
              </span>
            </div>
          )}

          {isHost && editingNextRound && nextRoundCfg && (
            <div className="mt-4 grid gap-3 sm:grid-cols-2 rounded-xl border border-sky-200 bg-sky-50 p-4">
              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-slate-700 mb-1.5">
                  Round {nextRoundCfg.roundNumber} Pattern
                </label>
                <select
                  value={nextRoundCfg.pattern}
                  onChange={(e) =>
                    handleNextRoundPatternChange(e.target.value as BingoPattern)
                  }
                  className="w-full rounded-lg border border-sky-300 bg-white px-3 py-2 text-sm text-slate-900 focus:border-sky-600 focus:outline-none"
                >
                  {BINGO_PATTERNS.map((p) => (
                    <option key={p.id} value={p.id}>
                      {p.label}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-slate-700 mb-1.5">
                  Round {nextRoundCfg.roundNumber} Prize (₱)
                </label>
                <input
                  type="number"
                  min={0}
                  step={500}
                  value={nextRoundCfg.prize}
                  onChange={(e) => handleNextRoundPrizeChange(Number(e.target.value))}
                  className="w-full rounded-lg border border-sky-300 bg-white px-3 py-2 font-mono-num text-sm text-slate-900 focus:border-sky-600 focus:outline-none"
                />
              </div>
            </div>
          )}
        </div>

        {/* Winning Card Showcase + Closeness Ranking Side-by-Side */}
        <div
          className={`grid gap-4 lg:grid-cols-12 ${
            isProjector ? 'flex-1 min-h-0 overflow-hidden' : ''
          }`}
        >
          {/* Winner's Card (if someone won) */}
          {winner && (
            <div
              className={`lg:col-span-5 rounded-2xl border border-sky-200 bg-white shadow-sm ${
                isProjector ? 'p-4 flex flex-col justify-between min-h-0' : 'p-5'
              }`}
            >
              <div className="flex items-center justify-between mb-2.5 shrink-0">
                <div>
                  <div className="text-[11px] font-bold uppercase tracking-wider text-amber-700">
                    Winning Bingo Card
                  </div>
                  <div className="text-lg font-bold text-slate-900">{winner.playerName}</div>
                </div>
                <div className="text-right">
                  <div className="text-[10px] uppercase tracking-wider text-slate-600">
                    Card Code
                  </div>
                  <div className="font-mono-num text-sm font-bold text-sky-700">
                    {winner.cardCode}
                  </div>
                </div>
              </div>

              <div className={isProjector ? 'flex-1 min-h-0 flex flex-col justify-center max-w-[360px] mx-auto w-full' : ''}>
                <div
                  className={`grid gap-1.5 mb-1.5 ${
                    winner.gridSize === 3 ? 'grid-cols-3' : 'grid-cols-5'
                  }`}
                >
                  {winner.headers.map((h) => (
                    <div
                      key={h}
                      className="rounded-lg bg-sky-600 py-1 text-center font-display text-sm sm:text-base font-black text-white"
                    >
                      {h}
                    </div>
                  ))}
                </div>

                <div
                  className={`grid gap-1.5 ${
                    winner.gridSize === 3 ? 'grid-cols-3' : 'grid-cols-5'
                  }`}
                >
                  {winner.cells.map((val, idx) => {
                    const isFree = val === null;
                    const isWinCell = winnerSet.has(idx);
                    const isMarked = isFree || markedSet.has(idx);
                    const isGoldenCell = val !== null && goldenSet.has(val);
                    return (
                      <div
                        key={idx}
                        className={`relative flex aspect-square flex-col items-center justify-center rounded-lg border text-center font-mono-num font-black transition ${
                          isWinCell
                            ? 'border-amber-500 bg-gradient-to-br from-amber-300 to-amber-500 text-slate-950 shadow-md ring-2 ring-sky-600'
                            : isMarked
                            ? 'border-emerald-400 bg-emerald-100 text-emerald-900'
                            : 'border-sky-200 bg-sky-50 text-slate-700'
                        }`}
                      >
                        <span
                          className={
                            isFree
                              ? 'text-[10px] font-black tracking-wider'
                              : isProjector
                                ? 'text-base sm:text-lg'
                                : 'text-lg sm:text-xl'
                          }
                        >
                          {isFree ? 'FREE' : val}
                        </span>
                        {isGoldenCell && (
                          <Sparkles
                            className={`absolute top-1 right-1 h-3 w-3 ${
                              isWinCell ? 'text-slate-950' : 'text-amber-600'
                            }`}
                          />
                        )}
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>
          )}

          {/* End-of-Round Closeness Ranking */}
          <div
            className={`${winner ? 'lg:col-span-7' : 'lg:col-span-12'} rounded-2xl border border-sky-200 bg-white shadow-sm ${
              isProjector ? 'p-4 flex flex-col min-h-0 overflow-hidden' : 'p-5'
            }`}
          >
            <div className="flex items-center justify-between mb-3 shrink-0">
              <div>
                <h3 className="font-display text-lg sm:text-xl font-bold text-slate-900">
                  End-of-Round Closeness Rankings
                </h3>
                <p className="text-xs text-slate-600">
                  Ranked by how many numbers each player needed to complete {winPatternMeta.shortLabel}
                </p>
              </div>
              <span className="font-mono-num text-xs font-semibold text-slate-600">
                {bingo.closenessRankings.length} Players
              </span>
            </div>

            {bingo.closenessRankings.length === 0 ? (
              <div className="rounded-xl border border-sky-200 bg-sky-50 p-6 text-center text-sm text-slate-600">
                No player cards recorded in this round.
              </div>
            ) : (
              <div
                className={
                  isProjector
                    ? 'grid grid-cols-1 sm:grid-cols-2 gap-2 overflow-hidden content-start'
                    : 'space-y-2 max-h-[380px] overflow-y-auto pr-1'
                }
              >
                {(isProjector
                  ? bingo.closenessRankings.slice(0, 10)
                  : bingo.closenessRankings
                ).map((entry) => (
                  <div
                    key={entry.playerId}
                    className={`flex items-center justify-between gap-2.5 rounded-xl border ${
                      isProjector ? 'px-3 py-2' : 'px-4 py-3'
                    } ${
                      entry.isWinner
                        ? 'border-amber-400 bg-amber-50'
                        : entry.remainingToBingo <= 2
                        ? 'border-sky-300 bg-sky-50'
                        : 'border-slate-200 bg-slate-50/70'
                    }`}
                  >
                    <div className="flex items-center gap-2.5 min-w-0">
                      <span
                        className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-lg font-mono-num text-xs font-black ${
                          entry.isWinner
                            ? 'bg-amber-400 text-slate-950'
                            : entry.rank === 2
                            ? 'bg-slate-700 text-white'
                            : 'bg-sky-100 text-sky-900'
                        }`}
                      >
                        #{entry.rank}
                      </span>
                      <div className="min-w-0">
                        <div className="flex items-center gap-1.5">
                          <span className="truncate text-sm font-bold text-slate-900">
                            {entry.playerName}
                          </span>
                          {entry.isWinner && (
                            <CheckCircle2 className="h-3.5 w-3.5 text-amber-600 shrink-0" />
                          )}
                        </div>
                        <div className="text-[11px] text-slate-600">
                          {entry.matchedCount} daubed · {entry.cardCode}
                        </div>
                      </div>
                    </div>

                    <div className="flex items-center gap-3 shrink-0 text-right">
                      <div>
                        <div
                          className={`font-mono-num text-xs sm:text-sm font-black ${
                            entry.isWinner
                              ? 'text-amber-700'
                              : entry.remainingToBingo === 1
                              ? 'text-emerald-700'
                              : entry.remainingToBingo <= 3
                              ? 'text-sky-700'
                              : 'text-slate-700'
                          }`}
                        >
                          {entry.isWinner
                            ? 'BINGO!'
                            : `${entry.remainingToBingo} away`}
                        </div>
                      </div>
                      <div className="min-w-[68px] border-l border-sky-200 pl-2.5">
                        <div className="font-mono-num text-xs font-bold text-emerald-700">
                          {formatPeso(entry.score)}
                        </div>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    );
  }

  // ACTIVE PLAY STAGE
  return (
    <div className={isProjector ? 'h-full flex flex-col gap-2.5 min-h-0' : 'space-y-4'}>
      {/* Top Round & Pattern Bar */}
      <div
        className={`flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-sky-200 bg-white shadow-sm shrink-0 ${
          isProjector ? 'px-4 py-2' : 'px-5 py-3.5'
        }`}
      >
        <div className="flex items-center gap-3.5 min-w-0">
          <BingoPatternDiagram
            pattern={bingo.currentPattern}
            gridSize={bingo.gridSize}
            size={isProjector ? 'xs' : 'sm'}
            light
          />
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-2 text-[11px] font-bold uppercase tracking-wider text-sky-700">
              <span>
                Round {bingo.currentRoundIndex + 1} of {bingo.totalRounds}
              </span>
              <span className="text-slate-400">·</span>
              <span>{variantMeta.name}</span>
              <span className="text-slate-400">·</span>
              <span className="inline-flex items-center gap-1 text-slate-700">
                <Lock className="h-3 w-3 text-rose-600" />
                Cards Locked
              </span>
            </div>
            <h2
              className={`font-display font-extrabold text-slate-900 truncate ${
                isProjector ? 'text-lg sm:text-xl' : 'text-xl sm:text-2xl mt-0.5'
              }`}
            >
              Target Pattern: <span className="text-sky-700">{patternMeta.label}</span>
            </h2>
          </div>
        </div>

        {/* Inline False Bingo Notice in Projector header so grid height never jumps */}
        {bingo.falseBingoAlert && isProjector && (
          <div
            key={bingo.falseBingoAlert.nonce}
            className="flex items-center gap-2 rounded-lg border border-rose-300 bg-rose-50 px-3 py-1.5 text-xs text-rose-900"
          >
            <AlertTriangle className="h-4 w-4 text-rose-600 shrink-0" />
            <span>
              <strong>False Bingo ({bingo.falseBingoAlert.playerName}):</strong>{' '}
              {bingo.falseBingoAlert.lostNumber !== null &&
              bingo.falseBingoAlert.replacedWithNumber !== null
                ? `${getBallLabel(bingo.falseBingoAlert.lostNumber, bingo.variant)} → ${getBallLabel(
                    bingo.falseBingoAlert.replacedWithNumber,
                    bingo.variant
                  )}`
                : 'No valid pattern'}
            </span>
          </div>
        )}

        <div className="flex flex-wrap items-center gap-3 shrink-0">
          <div className="text-right">
            <div className="text-[10px] font-bold uppercase tracking-wider text-slate-600">
              Round Prize
            </div>
            <div
              className={`font-mono-num font-black text-emerald-700 ${
                isProjector ? 'text-lg sm:text-xl' : 'text-2xl'
              }`}
            >
              {formatPeso(bingo.currentPrize)}
            </div>
            {bingo.variant === 'golden_jackpot' && !isProjector && (
              <div className="text-[11px] font-bold text-amber-700">
                2× with Golden Ball
              </div>
            )}
          </div>

          {isHost && (
            <div className="flex items-center gap-2">
              {onEndRound && (
                <button
                  type="button"
                  onClick={onEndRound}
                  className="rounded-xl border border-amber-400 bg-amber-50 px-3 py-2 text-xs font-bold text-amber-800 hover:bg-amber-100 transition cursor-pointer whitespace-nowrap"
                >
                  End Round
                </button>
              )}
              {onEndMatch && (
                <button
                  type="button"
                  onClick={onEndMatch}
                  className="rounded-xl border border-rose-300 bg-rose-50 px-3 py-2 text-xs font-bold text-rose-800 hover:bg-rose-100 transition cursor-pointer whitespace-nowrap"
                >
                  End Game
                </button>
              )}
            </div>
          )}
        </div>
      </div>

      {/* False Bingo Alert Banner (Standard Host View) */}
      {bingo.falseBingoAlert && !isProjector && (
        <div
          key={bingo.falseBingoAlert.nonce}
          className="flex items-center justify-between gap-3 rounded-xl border border-rose-300 bg-rose-50 px-4 py-2.5 text-sm text-rose-900"
        >
          <div className="flex items-center gap-2.5">
            <AlertTriangle className="h-5 w-5 text-rose-600 shrink-0" />
            <span>
              <strong>False Bingo by {bingo.falseBingoAlert.playerName}!</strong>{' '}
              {bingo.falseBingoAlert.lostNumber !== null &&
              bingo.falseBingoAlert.replacedWithNumber !== null
                ? `Penalty: ${getBallLabel(
                    bingo.falseBingoAlert.lostNumber,
                    bingo.variant
                  )} was replaced with a new number (${getBallLabel(
                    bingo.falseBingoAlert.replacedWithNumber,
                    bingo.variant
                  )}).`
                : bingo.falseBingoAlert.lostNumber !== null
                  ? `Penalty: ${getBallLabel(
                      bingo.falseBingoAlert.lostNumber,
                      bingo.variant
                    )} unmarked on their card.`
                  : 'Not a completed pattern yet.'}
            </span>
          </div>
          <span className="text-xs font-bold uppercase tracking-wider text-rose-700">
            Keep Playing
          </span>
        </div>
      )}

      {/* Main Split: 3D Roulette + All Spilled Balls | Master Board + Progress */}
      <div
        className={`grid gap-3 lg:grid-cols-12 ${
          isProjector ? 'flex-1 min-h-0 overflow-hidden' : ''
        }`}
      >
        {/* Left Column: 3D Roulette + Host Spin Controls + Spilled Balls Tray */}
        <div
          className={`lg:col-span-6 flex flex-col ${
            isProjector ? 'gap-2.5 min-h-0 overflow-hidden' : 'gap-4'
          }`}
        >
          <BingoRoulette3D
            variant={bingo.variant}
            drawnNumbers={bingo.drawnNumbers}
            goldenNumbers={bingo.goldenNumbers}
            latestBall={bingo.latestBall}
            drawnCount={bingo.drawnNumbers.length}
            maxNumber={bingo.maxNumber}
            compact={isProjector}
          />

          {/* Host Spin & Auto-Draw Controls */}
          {isHost && (
            <div className="rounded-2xl border border-sky-200 bg-white shadow-sm p-4 space-y-3 shrink-0">
              <div className="flex flex-wrap items-center gap-2.5">
                <button
                  type="button"
                  onClick={onSpinBall}
                  disabled={poolRemaining <= 0}
                  className="flex-1 inline-flex items-center justify-center gap-2 rounded-xl bg-amber-400 px-4 py-3 text-sm font-black uppercase tracking-wider text-slate-950 hover:bg-amber-300 disabled:opacity-40 transition shadow-md cursor-pointer"
                >
                  <RotateCw className="h-4 w-4" />
                  {poolRemaining > 0
                    ? `Spin Roulette (${poolRemaining} Left)`
                    : 'All Balls Drawn'}
                </button>

                {onToggleAutoDraw && (
                  <button
                    type="button"
                    onClick={() =>
                      onToggleAutoDraw(!bingo.autoDrawActive, bingo.autoDrawSec || 5)
                    }
                    disabled={poolRemaining <= 0}
                    className={`inline-flex items-center gap-2 rounded-xl px-4 py-3 text-sm font-bold transition cursor-pointer ${
                      bingo.autoDrawActive
                        ? 'bg-emerald-600 text-white hover:bg-emerald-700'
                        : 'border border-sky-300 bg-sky-50 text-slate-800 hover:bg-sky-100'
                    }`}
                  >
                    {bingo.autoDrawActive ? (
                      <>
                        <Pause className="h-4 w-4" />
                        Auto ({bingo.autoDrawSec || 5}s)
                      </>
                    ) : (
                      <>
                        <Play className="h-4 w-4" />
                        Auto Draw
                      </>
                    )}
                  </button>
                )}
              </div>

              {onToggleAutoDraw && (
                <div className="flex items-center justify-between text-xs text-slate-600">
                  <span>Auto-Draw Interval:</span>
                  <div className="flex items-center gap-1.5">
                    {[3, 5, 8, 12].map((sec) => (
                      <button
                        key={sec}
                        type="button"
                        onClick={() => onToggleAutoDraw(true, sec)}
                        className={`rounded-md px-2.5 py-1 font-mono-num font-bold transition cursor-pointer ${
                          bingo.autoDrawActive && bingo.autoDrawSec === sec
                            ? 'bg-sky-600 text-white'
                            : 'bg-sky-100 text-slate-800 hover:bg-sky-200'
                        }`}
                      >
                        {sec}s
                      </button>
                    ))}
                  </div>
                </div>
              )}
            </div>
          )}

          {/* Spilled 3D Number Balls Tray (Every Ball Drawn Stays Visible On Screen) */}
          <div
            className={`rounded-2xl border border-sky-200 bg-white shadow-sm ${
              isProjector
                ? 'flex-1 min-h-0 flex flex-col p-3 overflow-hidden'
                : 'p-4'
            }`}
          >
            <div className="flex items-center justify-between mb-2 shrink-0">
              <div className="flex items-center gap-2">
                <CircleDot className="h-4 w-4 text-amber-600" />
                <h3 className="text-xs sm:text-sm font-bold uppercase tracking-wider text-slate-900">
                  Drawn Balls History
                </h3>
              </div>
              <span className="font-mono-num text-xs font-bold text-slate-600">
                {bingo.drawnNumbers.length} called
              </span>
            </div>

            {bingo.drawnNumbers.length === 0 ? (
              <div className="flex-1 flex items-center justify-center rounded-xl border border-sky-200 bg-sky-50 py-4 text-center text-xs text-slate-600">
                No balls spilled yet. Spin the 3D roulette cage to call the first number!
              </div>
            ) : (
              <div
                className={`flex flex-wrap content-start gap-1.5 p-0.5 ${
                  isProjector ? 'flex-1 min-h-0 overflow-hidden' : 'max-h-56 overflow-y-auto'
                }`}
              >
                {bingo.drawnNumbers.map((num, idx) => (
                  <BingoBall3D
                    key={num}
                    num={num}
                    variant={bingo.variant}
                    isGolden={goldenSet.has(num)}
                    isNewest={idx === bingo.drawnNumbers.length - 1}
                    sizeClass={isProjector ? projectorBallSizing.size : 'h-10 w-10'}
                    innerClass={isProjector ? projectorBallSizing.inner : 'h-6 w-6'}
                    textClass={isProjector ? projectorBallSizing.text : 'text-xs'}
                  />
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Right Column: Master Caller Board & Player Progress Tracker */}
        <div
          className={`lg:col-span-6 flex flex-col ${
            isProjector ? 'gap-2.5 min-h-0 overflow-hidden' : 'gap-4'
          }`}
        >
          <div
            className={`rounded-2xl border border-sky-200 bg-white shadow-sm ${
              isProjector ? 'flex-1 min-h-0 flex flex-col justify-between p-3 overflow-hidden' : 'p-4 sm:p-5'
            }`}
          >
            <div className="flex items-center justify-between mb-2 shrink-0">
              <h3 className="font-display text-base sm:text-lg font-bold text-slate-900">
                Master Caller Board (1–{bingo.maxNumber})
              </h3>
              <span className="text-[11px] text-slate-600">
                Lit tiles have already spilled from the cage
              </span>
            </div>

            <div className={isProjector ? 'flex-1 min-h-0 flex flex-col justify-between gap-1.5' : 'space-y-2'}>
              {bingo.headers.map((letter, colIdx) => {
                const start = colIdx * colSpan + 1;
                const nums = Array.from({ length: colSpan }, (_, i) => start + i);
                return (
                  <div
                    key={letter}
                    className={`flex items-center gap-2 rounded-xl border border-sky-200 bg-sky-50/90 ${
                      isProjector ? 'px-2.5 py-1.5 flex-1 min-h-0' : 'p-2.5 flex-col sm:flex-row'
                    }`}
                  >
                    <div
                      className={`flex shrink-0 items-center justify-center rounded-lg bg-sky-600 font-display font-black text-white ${
                        isProjector ? 'h-8 w-8 text-base' : 'h-9 w-9 text-lg'
                      }`}
                    >
                      {letter}
                    </div>
                    <div
                      className={
                        isProjector
                          ? 'flex-1 grid gap-1 items-center'
                          : 'flex flex-wrap gap-1.5'
                      }
                      style={
                        isProjector
                          ? { gridTemplateColumns: `repeat(${colSpan}, minmax(0, 1fr))` }
                          : undefined
                      }
                    >
                      {nums.map((n) => {
                        const isCalled = drawnSet.has(n);
                        const isLatest = bingo.latestBall?.number === n;
                        const isGolden = goldenSet.has(n);
                        return (
                          <div
                            key={n}
                            className={`flex items-center justify-center rounded-md font-mono-num font-bold transition ${
                              isProjector ? 'h-7 text-[11px]' : 'h-8 w-8 text-xs'
                            } ${
                              isLatest
                                ? 'bg-amber-400 text-slate-950 ring-2 ring-sky-600 scale-105 shadow-md'
                                : isCalled
                                ? isGolden
                                  ? 'bg-gradient-to-br from-amber-300 to-amber-500 text-slate-950 font-black'
                                  : 'bg-emerald-600 text-white font-black'
                                : 'bg-white border border-sky-200 text-slate-600'
                            }`}
                          >
                            {n}
                          </div>
                        );
                      })}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Live Player Closeness Tracker */}
          <div
            className={`rounded-2xl border border-sky-200 bg-white shadow-sm shrink-0 ${
              isProjector ? 'p-3' : 'p-4'
            }`}
          >
            <div className="flex items-center justify-between mb-2">
              <div className="flex items-center gap-2">
                <Users className="h-4 w-4 text-sky-600" />
                <h3 className="text-xs sm:text-sm font-bold uppercase tracking-wider text-slate-900">
                  Player Progress Tracker
                </h3>
              </div>
              <span className="text-[11px] text-slate-600">
                Tap numbers on your phone manually
              </span>
            </div>

            {bingo.closenessRankings.length === 0 ? (
              <p className="text-xs text-slate-600">Waiting for players with Bingo cards...</p>
            ) : (
              <div className="grid gap-1.5 sm:grid-cols-3 lg:grid-cols-4">
                {bingo.closenessRankings.slice(0, isProjector ? 8 : 12).map((r) => (
                  <div
                    key={r.playerId}
                    className={`flex items-center justify-between rounded-lg border px-2.5 py-1.5 text-xs ${
                      r.remainingToBingo <= 1
                        ? 'border-amber-400 bg-amber-50'
                        : 'border-sky-200 bg-sky-50/70'
                    }`}
                  >
                    <div className="min-w-0">
                      <div className="truncate font-bold text-slate-900">{r.playerName}</div>
                      <div className="font-mono-num text-[10px] text-slate-600">
                        {r.matchedCount} daubed
                      </div>
                    </div>
                    <span
                      className={`shrink-0 font-mono-num font-black ${
                        r.remainingToBingo <= 1 ? 'text-amber-700' : 'text-sky-700'
                      }`}
                    >
                      {r.remainingToBingo} left
                    </span>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
