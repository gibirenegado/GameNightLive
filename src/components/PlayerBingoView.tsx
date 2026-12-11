import { useState } from 'react';
import {
  AlertTriangle,
  Check,
  Copy,
  KeyRound,
  Lock,
  LogOut,
  RefreshCw,
  Sparkles,
  Trophy,
  Unlock,
} from 'lucide-react';
import type { LiveSessionState } from '../types';
import { BINGO_VARIANTS, getBallLabel, getBingoPatternMeta } from '../utils/bingo';
import { formatPeso } from '../utils/format';
import { BingoPatternDiagram } from './BingoArena';

export interface BingoPlayerNotice {
  nonce: number;
  severity: 'info' | 'warn' | 'penalty';
  message: string;
  penaltyCellIndex?: number | null;
  lostNumber?: number | null;
  replacedWithNumber?: number | null;
}

interface PlayerBingoViewProps {
  session: LiveSessionState;
  playerId: string;
  notice?: BingoPlayerNotice | null;
  onNewCard: () => void;
  onLoadCardCode: (code: string) => void;
  onToggleCell: (cellIndex: number) => void;
  onClaimBingo: () => void;
  onLeaveSession: () => void;
}

export function PlayerBingoView({
  session,
  playerId,
  notice,
  onNewCard,
  onLoadCardCode,
  onToggleCell,
  onClaimBingo,
  onLeaveSession,
}: PlayerBingoViewProps) {
  const [codeInput, setCodeInput] = useState('');
  const [copiedCode, setCopiedCode] = useState(false);

  const bingo = session.bingo;
  const me = session.players.find((p) => p.id === playerId);
  const myCard = bingo?.playerCards[playerId];

  if (!bingo) return null;

  const variantMeta = BINGO_VARIANTS[bingo.variant];
  const patternMeta = getBingoPatternMeta(bingo.currentPattern);
  const markedSet = new Set(myCard?.markedIndices || []);
  const goldenSet = new Set(bingo.goldenNumbers);
  const myRank = bingo.closenessRankings.find((r) => r.playerId === playerId);
  const isPlaying = session.phase === 'bingo_playing';
  const isRoundEnd = session.phase === 'bingo_round_end';
  const isLobby = session.phase === 'lobby';
  const canSwapCard = (isLobby || isRoundEnd) && !bingo.cardsLocked;

  const handleCopyCode = async () => {
    if (!myCard?.code) return;
    try {
      await navigator.clipboard.writeText(myCard.code);
      setCopiedCode(true);
      setTimeout(() => setCopiedCode(false), 1800);
    } catch {
      // ignore clipboard restriction
    }
  };

  const handleLoadCodeSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!canSwapCard || !codeInput.trim()) return;
    onLoadCardCode(codeInput.trim());
    setCodeInput('');
  };

  return (
    <div className="mx-auto max-w-md px-3.5 py-4 space-y-4 text-slate-900">
      {/* Player Header (Bright Daylight Card) */}
      <div className="rounded-2xl border border-sky-200 bg-white p-4 flex items-center justify-between gap-3 shadow-sm">
        <div className="min-w-0">
          <p className="text-[11px] font-bold uppercase tracking-wider text-sky-700">
            PIN {session.pin} · {variantMeta.name}
          </p>
          <h2 className="font-display text-lg font-extrabold text-slate-900 truncate">
            {me?.name || 'Bingo Player'}
          </h2>
        </div>
        <div className="text-right shrink-0">
          <p className="text-[10px] font-bold uppercase tracking-wider text-slate-500">
            Total Prize
          </p>
          <p className="font-mono-num text-xl font-black text-emerald-700">
            {formatPeso(me?.score || 0)}
          </p>
        </div>
      </div>

      {/* Round & Target Pattern Strip */}
      <div className="rounded-2xl border border-sky-200 bg-white p-3.5 flex items-center justify-between gap-3 shadow-sm">
        <div className="flex items-center gap-3 min-w-0">
          <BingoPatternDiagram
            pattern={bingo.currentPattern}
            gridSize={bingo.gridSize}
            size="sm"
            light
          />
          <div className="min-w-0">
            <div className="text-[11px] font-bold uppercase tracking-wider text-slate-600">
              Round {bingo.currentRoundIndex + 1} of {bingo.totalRounds} ·{' '}
              <span className="text-emerald-700 font-mono-num">
                {formatPeso(bingo.currentPrize)}
              </span>
            </div>
            <div className="truncate font-display text-sm font-extrabold text-sky-800">
              {patternMeta.label}
            </div>
          </div>
        </div>

        {bingo.latestBall && isPlaying && (
          <div className="shrink-0 rounded-xl bg-sky-100 border border-sky-300 px-3 py-1 text-right">
            <div className="text-[10px] font-bold uppercase tracking-wider text-sky-800">
              Called
            </div>
            <div className="font-mono-num text-lg font-black text-slate-900">
              {bingo.latestBall.label}
            </div>
          </div>
        )}
      </div>

      {/* Round End Winner & Closeness Banner */}
      {isRoundEnd && bingo.lastWinner && (
        <div
          className={`rounded-2xl border p-4 space-y-2 shadow-sm ${
            bingo.lastWinner.playerId === playerId
              ? 'border-amber-400 bg-amber-50'
              : 'border-sky-200 bg-white'
          }`}
        >
          <div className="flex items-center gap-2 font-display text-base font-black text-slate-900">
            <Trophy className="h-5 w-5 text-amber-600 shrink-0" />
            {bingo.lastWinner.playerId === playerId
              ? `YOU WON ROUND ${bingo.lastWinner.roundNumber}! (+${formatPeso(
                  bingo.lastWinner.prizeAwarded
                )})`
              : `${bingo.lastWinner.playerName} got BINGO!`}
          </div>
          {myRank && !myRank.isWinner && (
            <p className="text-xs text-slate-700">
              Your Closeness Rank: <strong className="text-sky-800">#{myRank.rank}</strong> · You
              were <strong className="text-amber-700">{myRank.remainingToBingo}</strong> number
              {myRank.remainingToBingo === 1 ? '' : 's'} away ({myRank.matchedCount} daubed).
            </p>
          )}
        </div>
      )}

      {/* Feedback Notice / False Bingo Penalty Alert */}
      {notice && (
        <div
          key={notice.nonce}
          className={`flex items-start gap-2.5 rounded-xl border px-3.5 py-2.5 text-xs font-semibold ${
            notice.severity === 'penalty'
              ? 'border-rose-300 bg-rose-50 text-rose-900'
              : notice.severity === 'warn'
              ? 'border-amber-300 bg-amber-50 text-amber-900'
              : 'border-emerald-300 bg-emerald-50 text-emerald-900'
          }`}
        >
          <AlertTriangle className="h-4 w-4 shrink-0 mt-0.5" />
          <span>{notice.message}</span>
        </div>
      )}

      {/* Player's Unique Light Bingo Card */}
      {myCard ? (
        <div className="rounded-2xl border border-sky-200 bg-white p-3.5 space-y-3 shadow-sm">
          {/* Card Code & Lock Status */}
          <div className="flex items-center justify-between gap-2 text-xs">
            <div className="flex items-center gap-1.5">
              <span className="text-slate-600">Card Code:</span>
              <span className="font-mono-num font-bold text-sky-800">{myCard.code}</span>
              <button
                type="button"
                onClick={handleCopyCode}
                className="rounded p-1 text-slate-500 hover:bg-sky-100 hover:text-slate-900 cursor-pointer"
                title="Copy Card Code for future games"
              >
                {copiedCode ? (
                  <Check className="h-3.5 w-3.5 text-emerald-600" />
                ) : (
                  <Copy className="h-3.5 w-3.5" />
                )}
              </button>
            </div>
            <span
              className={`inline-flex items-center gap-1 text-[11px] font-bold ${
                bingo.cardsLocked ? 'text-rose-700' : 'text-emerald-700'
              }`}
            >
              {bingo.cardsLocked ? (
                <>
                  <Lock className="h-3 w-3" /> Locked
                </>
              ) : (
                <>
                  <Unlock className="h-3 w-3" /> Unlocked
                </>
              )}
            </span>
          </div>

          {/* Headers */}
          <div
            className={`grid gap-1.5 ${
              myCard.gridSize === 3 ? 'grid-cols-3' : 'grid-cols-5'
            }`}
          >
            {myCard.headers.map((h) => (
              <div
                key={h}
                className="rounded-lg bg-sky-600 py-1.5 text-center font-display text-base font-black text-white shadow-sm"
              >
                {h}
              </div>
            ))}
          </div>

          {/* Interactive Manual Daub Grid */}
          <div
            className={`grid gap-1.5 ${
              myCard.gridSize === 3 ? 'grid-cols-3' : 'grid-cols-5'
            }`}
          >
            {myCard.cells.map((val, idx) => {
              const isFree = val === null;
              const isMarked = isFree || markedSet.has(idx);
              const isPenaltyCell = notice?.penaltyCellIndex === idx;
              const isGolden = val !== null && goldenSet.has(val);
              const isWinnerCell =
                isRoundEnd &&
                bingo.lastWinner?.playerId === playerId &&
                bingo.lastWinner.winningIndices.includes(idx);

              return (
                <button
                  key={idx}
                  type="button"
                  disabled={isFree || !isPlaying}
                  onClick={() => {
                    if (typeof navigator !== 'undefined' && navigator.vibrate) {
                      navigator.vibrate(25);
                    }
                    onToggleCell(idx);
                  }}
                  aria-label={isFree ? 'Free square' : getBallLabel(val, bingo.variant)}
                  className={`relative flex aspect-square min-h-[48px] items-center justify-center rounded-xl border-2 font-mono-num font-black transition active:scale-95 ${
                    isWinnerCell
                      ? 'border-amber-500 bg-gradient-to-br from-amber-300 to-amber-500 text-slate-950 shadow-md'
                      : isPenaltyCell
                      ? 'border-rose-500 bg-rose-100 text-rose-900 ring-2 ring-rose-400'
                      : isFree
                      ? 'border-amber-400 bg-amber-100 text-amber-900 cursor-default'
                      : isMarked
                      ? 'border-emerald-600 bg-gradient-to-br from-emerald-500 to-emerald-600 text-white shadow-md shadow-emerald-500/20 cursor-pointer'
                      : 'border-sky-200 bg-sky-50 text-slate-900 hover:border-sky-400 cursor-pointer'
                  }`}
                >
                  <span className={isFree ? 'text-[11px] font-black' : 'text-lg sm:text-xl'}>
                    {isFree ? 'FREE' : val}
                  </span>
                  {isPenaltyCell && notice?.replacedWithNumber != null && (
                    <span className="absolute -top-1.5 -left-1.5 rounded bg-rose-600 px-1 py-0.5 text-[9px] font-black uppercase leading-none text-white shadow">
                      NEW
                    </span>
                  )}
                  {isGolden && (
                    <Sparkles
                      className={`absolute top-1 right-1 h-3 w-3 ${
                        isMarked ? 'text-yellow-100' : 'text-amber-500'
                      }`}
                    />
                  )}
                </button>
              );
            })}
          </div>

          {/* Primary Action Area */}
          {isPlaying && (
            <div className="space-y-2 pt-1">
              <button
                type="button"
                onClick={() => {
                  if (typeof navigator !== 'undefined' && navigator.vibrate) {
                    navigator.vibrate([50, 30, 80]);
                  }
                  onClaimBingo();
                }}
                className="w-full min-h-[54px] rounded-xl bg-gradient-to-r from-amber-400 via-yellow-300 to-amber-500 py-3.5 font-display text-xl font-black uppercase tracking-widest text-slate-950 shadow-lg hover:brightness-105 active:scale-[0.98] transition cursor-pointer"
              >
                BINGO!
              </button>
              <p className="text-center text-[11px] text-slate-600">
                Tap numbers on your card as they spill on screen. False BINGO replaces 1 random correct number with a new one!
              </p>
            </div>
          )}

          {/* Shuffle / Load Saved Card Code (ONLY when unlocked) */}
          {canSwapCard && (
            <div className="space-y-2.5 border-t border-sky-100 pt-3">
              <button
                type="button"
                onClick={onNewCard}
                className="w-full min-h-[44px] inline-flex items-center justify-center gap-2 rounded-xl border border-sky-200 bg-sky-50 px-4 py-2.5 text-xs font-bold text-slate-800 hover:bg-sky-100 transition cursor-pointer"
              >
                <RefreshCw className="h-3.5 w-3.5 text-sky-700" />
                Generate Different Unique Card
              </button>

              <form onSubmit={handleLoadCodeSubmit} className="flex gap-2">
                <div className="relative flex-1">
                  <KeyRound className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-slate-500" />
                  <input
                    type="text"
                    value={codeInput}
                    onChange={(e) => setCodeInput(e.target.value.toUpperCase())}
                    placeholder="Enter saved code (e.g. B75-8F2K9Q)"
                    maxLength={18}
                    className="w-full min-h-[44px] rounded-xl border border-sky-200 bg-sky-50 pl-8 pr-3 text-xs font-mono-num text-slate-900 placeholder:text-slate-500 focus:border-sky-500 focus:outline-none"
                  />
                </div>
                <button
                  type="submit"
                  disabled={!codeInput.trim()}
                  className="min-h-[44px] rounded-xl bg-sky-600 px-3.5 text-xs font-bold text-white hover:bg-sky-500 disabled:opacity-40 transition cursor-pointer"
                >
                  Load
                </button>
              </form>
            </div>
          )}

          {isLobby && (
            <p className="text-center text-xs text-slate-600">
              Waiting for the host to start Round 1. Your card will lock once the round begins!
            </p>
          )}
        </div>
      ) : (
        <div className="rounded-2xl border border-sky-200 bg-white p-6 text-center text-sm text-slate-600">
          Generating your unique Bingo card...
        </div>
      )}

      {/* Game Over Summary */}
      {session.phase === 'game_over' && (
        <div className="rounded-2xl border border-amber-300 bg-amber-50 p-5 text-center space-y-2 shadow-sm">
          <Trophy className="mx-auto h-9 w-9 text-amber-600" />
          <p className="font-display text-lg font-bold text-slate-900">Bingo Session Complete!</p>
          <p className="text-xs text-slate-700">
            Save your card code <span className="font-mono-num font-bold text-sky-800">{myCard?.code}</span> to
            replay this exact card in future games.
          </p>
        </div>
      )}

      <div className="flex justify-center pt-1">
        <button
          type="button"
          onClick={onLeaveSession}
          className="inline-flex items-center gap-2 rounded-lg border border-sky-300 bg-white px-4 py-2 text-xs font-semibold text-slate-700 hover:bg-sky-100 hover:text-slate-900 transition-colors cursor-pointer"
        >
          <LogOut className="h-3.5 w-3.5" />
          Leave Game Room
        </button>
      </div>
    </div>
  );
}
