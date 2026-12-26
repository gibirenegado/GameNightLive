import React, { useEffect, useState } from 'react';
import {
  AlertTriangle,
  ArrowLeft,
  ArrowRight,
  Check,
  CheckCircle2,
  Dices,
  Flag,
  Link2,
  Pause,
  Play,
  Plus,
  RotateCcw,
  Sparkles,
  Trophy,
  Unlink,
  X,
  XCircle,
} from 'lucide-react';
import type { LiveSessionState, ScattergoriesAnswerEntry } from '../types';
import { SCATTERGORIES_PACK_META } from '../data/scattergoriesCategories';
import { CountdownBadge } from './CountdownBadge';
import { ScattergoriesDie } from './ScattergoriesDie';

interface ScattergoriesArenaProps {
  session: LiveSessionState;
  isHost: boolean;
  isProjector?: boolean;
  onRerollLetter?: () => void;
  onAdjustTimer?: (action: 'pause' | 'resume' | 'add_sec', deltaSec?: number) => void;
  onEndAnswering?: () => void;
  onReviewNav?: (direction: 'prev' | 'next', index?: number) => void;
  onChallenge?: (categoryIndex: number, targetPlayerId: string) => void;
  onResolveChallenge?: () => void;
  onOverrideAnswer?: (
    categoryIndex: number,
    targetPlayerId: string,
    override: 'none' | 'approve' | 'reject'
  ) => void;
  onLinkDuplicates?: (categoryIndex: number, playerIds: string[]) => void;
  onUnlinkDuplicate?: (categoryIndex: number, targetPlayerId: string) => void;
  onFinishRound?: () => void;
  onNextRound?: () => void;
  onEndGame?: () => void;
}

function getReasonLabel(entry: ScattergoriesAnswerEntry): string {
  switch (entry.reason) {
    case 'blank':
      return 'No Answer';
    case 'auto_duplicate':
      return 'Duplicate · 0 pts';
    case 'manual_duplicate':
      return 'Linked Duplicate · 0 pts';
    case 'vote_invalid':
      return 'Voted Invalid · 0 pts';
    case 'host_rejected':
      return 'Rejected by Host · 0 pts';
    case 'host_approved':
      return 'Approved by Host';
    case 'vote_valid':
      return 'Voted Valid';
    default:
      return 'Unique';
  }
}

export const ScattergoriesArena: React.FC<ScattergoriesArenaProps> = ({
  session,
  isHost,
  isProjector = false,
  onRerollLetter,
  onAdjustTimer,
  onEndAnswering,
  onReviewNav,
  onChallenge,
  onResolveChallenge,
  onOverrideAnswer,
  onLinkDuplicates,
  onUnlinkDuplicate,
  onFinishRound,
  onNextRound,
  onEndGame,
}) => {
  const sg = session.scattergories;
  const [linkSelection, setLinkSelection] = useState<string[]>([]);

  useEffect(() => {
    setLinkSelection([]);
  }, [sg?.reviewCategoryIndex, session.phase]);

  if (!sg) return null;

  const packMeta = SCATTERGORIES_PACK_META[sg.settings.categoryPack];
  const activePlayers = sg.players.filter((p) => !p.isSpectator);
  const lockedCount = activePlayers.filter((p) => p.lockedIn).length;

  // PHASE 1: DIE ROLL & CATEGORY REVEAL
  if (session.phase === 'scatter_roll') {
    return (
      <div
        className={`mx-auto max-w-5xl w-full flex flex-col items-center justify-center gap-6 ${
          isProjector ? 'h-full py-2 overflow-hidden' : 'py-10'
        }`}
      >
        <div className="text-center space-y-2">
          <p className="text-xs font-semibold tracking-wider text-amber-300">
            Round {sg.roundNumber} of {sg.totalRounds} · {packMeta.label} · {sg.categories.length} Categories
          </p>
          <h2 className="font-display text-3xl sm:text-5xl font-black text-white text-balance">
            Rolling the Letter Die
          </h2>
        </div>

        <ScattergoriesDie
          letter={sg.letter}
          rolling
          rollNonce={sg.rollNonce}
          letterPool={sg.settings.letterPool}
          size={isProjector ? 'xl' : 'lg'}
        />

        <p className="text-sm sm:text-base text-slate-300 max-w-md text-center">
          Get ready! As soon as the letter locks in, all {sg.categories.length} categories reveal on every phone.
        </p>

        {sg.usedLetters.length > 1 && (
          <div className="text-xs text-slate-400">
            Previous letters: {sg.usedLetters.slice(0, -1).join(' · ')}
          </div>
        )}
      </div>
    );
  }

  // PHASE 2: SIMULTANEOUS ANSWERING SPRINT
  if (session.phase === 'scatter_answering') {
    return (
      <div
        className={`mx-auto max-w-7xl w-full flex flex-col gap-4 ${
          isProjector ? 'h-full min-h-0 overflow-hidden' : ''
        }`}
      >
        {/* Top Letter & Timer Strip */}
        <div className="shrink-0 rounded-2xl border border-slate-700/80 bg-[#12192B] p-4 sm:p-5 flex flex-wrap items-center justify-between gap-4 shadow-xl">
          <div className="flex items-center gap-4 min-w-0">
            <div className="flex h-16 w-16 sm:h-20 sm:w-20 shrink-0 items-center justify-center rounded-2xl bg-amber-400 font-display text-4xl sm:text-5xl font-black text-slate-950 shadow-lg">
              {sg.letter}
            </div>
            <div className="min-w-0 space-y-1">
              <p className="text-xs font-semibold text-amber-300">
                Round {sg.roundNumber} of {sg.totalRounds} · {packMeta.label}
              </p>
              <h2 className="font-display text-2xl sm:text-3xl font-extrabold text-white truncate">
                Words Starting With &ldquo;{sg.letter}&rdquo;
              </h2>
              <p className="text-xs text-slate-400 font-mono-num">
                {lockedCount}/{activePlayers.length} Locked In
                {sg.settings.alliterationBonus ? ' · Alliteration Bonus Active' : ''}
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <CountdownBadge
              timerEndsAt={sg.timerEndsAt}
              pausedSecondsLeft={sg.timerPausedRemainingSec}
              playTicks={sg.settings.soundEffectsEnabled}
              urgentThresholdSec={10}
            />
            {isHost && onAdjustTimer && (
              <>
                <button
                  type="button"
                  onClick={() => onAdjustTimer(sg.timerPaused ? 'resume' : 'pause')}
                  className="inline-flex items-center gap-1.5 rounded-lg border border-slate-700 bg-slate-900 px-3 py-2 text-xs font-semibold text-slate-100 hover:bg-slate-800 whitespace-nowrap cursor-pointer"
                >
                  {sg.timerPaused ? <Play className="h-3.5 w-3.5 text-emerald-400" /> : <Pause className="h-3.5 w-3.5 text-amber-400" />}
                  {sg.timerPaused ? 'Resume' : 'Pause'}
                </button>
                <button
                  type="button"
                  onClick={() => onAdjustTimer('add_sec', 30)}
                  className="inline-flex items-center gap-1 rounded-lg border border-slate-700 bg-slate-900 px-2.5 py-2 text-xs font-semibold text-slate-100 hover:bg-slate-800 whitespace-nowrap cursor-pointer"
                >
                  <Plus className="h-3.5 w-3.5" />
                  30s
                </button>
              </>
            )}
            {isHost && onRerollLetter && (
              <button
                type="button"
                onClick={onRerollLetter}
                className="inline-flex items-center gap-1.5 rounded-lg border border-slate-700 bg-slate-900 px-3 py-2 text-xs font-semibold text-slate-200 hover:bg-slate-800 whitespace-nowrap cursor-pointer"
              >
                <Dices className="h-3.5 w-3.5 text-amber-400" />
                Reroll Die
              </button>
            )}
            {isHost && onEndAnswering && (
              <button
                type="button"
                onClick={onEndAnswering}
                className="inline-flex items-center gap-1.5 rounded-lg bg-rose-600 px-3.5 py-2 text-xs font-bold text-white hover:bg-rose-500 whitespace-nowrap cursor-pointer"
              >
                <Flag className="h-3.5 w-3.5" />
                Stop Timer &amp; Review
              </button>
            )}
          </div>
        </div>

        {/* Main Split: Ivory Tabletop Category Sheet + Live Player Status */}
        <div
          className={`grid grid-cols-1 lg:grid-cols-12 gap-4 ${
            isProjector ? 'flex-1 min-h-0 overflow-hidden' : ''
          }`}
        >
          {/* Numbered Clipboard Category Card */}
          <div className="lg:col-span-8 rounded-2xl border border-amber-200/30 bg-[#FBF7EE] text-slate-900 p-5 sm:p-6 shadow-xl flex flex-col min-h-0">
            <div className="flex items-center justify-between gap-2 pb-3 border-b-2 border-rose-400/55 shrink-0">
              <h3 className="font-display text-lg sm:text-xl font-extrabold text-slate-900">
                Round {sg.roundNumber} Category Sheet
              </h3>
              <span className="font-mono-num text-xs font-bold text-slate-600">
                {sg.categories.length} Categories · Letter {sg.letter}
              </span>
            </div>

            <ol className="grid grid-cols-1 sm:grid-cols-2 gap-x-8 gap-y-2.5 pt-4 overflow-y-auto">
              {sg.categories.map((cat, idx) => (
                <li
                  key={idx}
                  className="flex items-baseline gap-3 border-b border-slate-300/80 pb-2 text-sm sm:text-base"
                >
                  <span className="font-mono-num text-xs font-bold text-rose-700 w-6 shrink-0">
                    {String(idx + 1).padStart(2, '0')}
                  </span>
                  <span className="font-semibold text-slate-900 leading-snug">{cat}</span>
                </li>
              ))}
            </ol>
          </div>

          {/* Live Player Progress Roster */}
          <div className="lg:col-span-4 rounded-2xl border border-slate-700/80 bg-[#12192B] p-4 sm:p-5 flex flex-col min-h-0">
            <div className="flex items-center justify-between pb-3 border-b border-slate-800 shrink-0">
              <h3 className="font-display text-base font-bold text-white">
                Contestants
              </h3>
              <span className="font-mono-num text-xs text-slate-400">
                {activePlayers.length} playing
              </span>
            </div>

            <div className="mt-3 space-y-2 overflow-y-auto pr-1">
              {sg.players.map((p) => (
                <div
                  key={p.playerId}
                  className={`flex items-center justify-between gap-2 rounded-xl border px-3.5 py-2.5 ${
                    p.lockedIn
                      ? 'border-emerald-500/45 bg-emerald-950/35'
                      : 'border-slate-800 bg-slate-950/60'
                  }`}
                >
                  <div className="min-w-0">
                    <p className="text-sm font-semibold text-white truncate">
                      {p.playerName}
                    </p>
                    <p className="text-xs text-slate-400 font-mono-num">
                      {p.isSpectator
                        ? 'Joining next round'
                        : p.lockedIn
                          ? 'Locked in'
                          : `${p.answeredCount}/${sg.categories.length} filled`}
                    </p>
                  </div>
                  {p.lockedIn ? (
                    <CheckCircle2 className="h-5 w-5 text-emerald-400 shrink-0" />
                  ) : (
                    <span className="font-mono-num text-xs font-semibold text-amber-300 shrink-0">
                      {p.score} pts
                    </span>
                  )}
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    );
  }

  // PHASE 3: CATEGORY-BY-CATEGORY REVIEW & VOTING
  if (session.phase === 'scatter_review') {
    const activeCat = sg.reviewCategories[sg.reviewCategoryIndex];
    const nonEmptyCount = sg.reviewCategories.filter((c) => !c.skippedEmpty).length;
    const nonEmptyPos =
      sg.reviewCategories
        .slice(0, sg.reviewCategoryIndex + 1)
        .filter((c) => !c.skippedEmpty).length || 1;
    const challenge = sg.activeChallenge;

    const toggleLinkSelect = (playerId: string) => {
      setLinkSelection((prev) =>
        prev.includes(playerId) ? prev.filter((id) => id !== playerId) : [...prev, playerId]
      );
    };

    return (
      <div
        className={`mx-auto max-w-7xl w-full flex flex-col gap-4 ${
          isProjector ? 'h-full min-h-0 overflow-hidden' : ''
        }`}
      >
        {/* Review Header & Category Navigation */}
        <div className="shrink-0 rounded-2xl border border-slate-700/80 bg-[#12192B] p-4 sm:p-5 flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-4 min-w-0">
            <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-xl bg-amber-400 font-display text-3xl font-black text-slate-950">
              {sg.letter}
            </div>
            <div className="min-w-0">
              <p className="text-xs font-semibold text-amber-300 font-mono-num">
                Review {nonEmptyPos} of {nonEmptyCount} · Category #{(activeCat?.index ?? 0) + 1} · Round {sg.roundNumber}
              </p>
              <h2 className="font-display text-2xl sm:text-3xl font-black text-white truncate">
                {activeCat?.prompt || 'Reviewing Answers'}
              </h2>
            </div>
          </div>

          {isHost && (
            <div className="flex flex-wrap items-center gap-2">
              {linkSelection.length >= 2 && onLinkDuplicates && activeCat && (
                <button
                  type="button"
                  onClick={() => {
                    onLinkDuplicates(activeCat.index, linkSelection);
                    setLinkSelection([]);
                  }}
                  className="inline-flex items-center gap-1.5 rounded-lg bg-rose-600 px-3.5 py-2 text-xs font-bold text-white hover:bg-rose-500 whitespace-nowrap cursor-pointer"
                >
                  <Link2 className="h-3.5 w-3.5" />
                  Link {linkSelection.length} as Duplicate
                </button>
              )}
              <button
                type="button"
                onClick={() => onReviewNav?.('prev')}
                disabled={nonEmptyPos <= 1}
                className="inline-flex items-center gap-1.5 rounded-lg border border-slate-700 bg-slate-900 px-3.5 py-2 text-xs font-semibold text-slate-200 hover:bg-slate-800 disabled:opacity-40 whitespace-nowrap cursor-pointer"
              >
                <ArrowLeft className="h-4 w-4" />
                Previous
              </button>
              <button
                type="button"
                onClick={() => onReviewNav?.('next')}
                className="inline-flex items-center gap-1.5 rounded-lg bg-amber-400 px-4 py-2 text-xs font-bold text-slate-950 hover:bg-amber-300 whitespace-nowrap cursor-pointer"
              >
                {nonEmptyPos >= nonEmptyCount ? 'Show Round Leaderboard' : 'Next Category'}
                <ArrowRight className="h-4 w-4" />
              </button>
              {onFinishRound && nonEmptyPos < nonEmptyCount && (
                <button
                  type="button"
                  onClick={onFinishRound}
                  className="inline-flex items-center gap-1.5 rounded-lg border border-slate-700 bg-slate-900 px-3 py-2 text-xs font-semibold text-slate-300 hover:bg-slate-800 whitespace-nowrap cursor-pointer"
                >
                  End Review
                </button>
              )}
            </div>
          )}
        </div>

        {/* Live 10-Second Majority Vote Challenge Banner */}
        {challenge && (
          <div className="shrink-0 rounded-2xl border-2 border-amber-400 bg-[#1B243B] p-4 sm:p-5 flex flex-wrap items-center justify-between gap-4 shadow-2xl">
            <div className="space-y-1 min-w-0">
              <p className="text-xs font-semibold text-amber-300 flex items-center gap-1.5">
                <AlertTriangle className="h-4 w-4" />
                Challenge Vote · Called by {challenge.challengerName}
              </p>
              <p className="font-display text-xl sm:text-2xl font-black text-white truncate">
                {challenge.targetPlayerName}: &ldquo;{challenge.answerText}&rdquo;
              </p>
              <p className="text-xs text-slate-300 font-mono-num">
                Valid: {challenge.validVotes} · Invalid: {challenge.invalidVotes} · Ties default to Valid
              </p>
            </div>

            <div className="flex items-center gap-3">
              {challenge.resolvedOutcome ? (
                <div
                  className={`rounded-xl px-4 py-2.5 text-sm font-black ${
                    challenge.resolvedOutcome === 'valid'
                      ? 'bg-emerald-500 text-slate-950'
                      : 'bg-rose-600 text-white'
                  }`}
                >
                  {challenge.resolvedOutcome === 'valid' ? 'Voted VALID (+1)' : 'Voted INVALID (0 pts)'}
                </div>
              ) : (
                <>
                  <CountdownBadge
                    timerEndsAt={challenge.endsAt}
                    playTicks={sg.settings.soundEffectsEnabled}
                    urgentThresholdSec={5}
                  />
                  {isHost && onResolveChallenge && (
                    <button
                      type="button"
                      onClick={onResolveChallenge}
                      className="rounded-lg bg-amber-400 px-3.5 py-2 text-xs font-bold text-slate-950 hover:bg-amber-300 whitespace-nowrap cursor-pointer"
                    >
                      Close Vote Now
                    </button>
                  )}
                </>
              )}
            </div>
          </div>
        )}

        {/* High-Contrast Tabletop Answer Cards */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3.5 overflow-y-auto pr-1">
          {(activeCat?.answers || []).map((entry) => {
            const isSelectedForLink = linkSelection.includes(entry.playerId);
            const isCrossedOut = entry.status === 'duplicate' || entry.status === 'invalid';
            const isBlank = entry.status === 'blank';
            const cardStyle = isBlank
              ? 'border-slate-800 bg-slate-900/55 text-slate-500'
              : isCrossedOut
                ? 'border-rose-400/70 bg-[#FDF2F2] text-slate-900'
                : 'border-emerald-500/60 bg-[#FBF7EE] text-slate-900';

            return (
              <div
                key={entry.playerId}
                className={`rounded-2xl border-2 p-4 flex flex-col justify-between gap-3 transition-transform ${cardStyle} ${
                  isSelectedForLink ? 'ring-2 ring-amber-400 ring-offset-2 ring-offset-slate-950' : ''
                }`}
              >
                <div className="space-y-1.5">
                  <div className="flex items-center justify-between gap-2 text-xs">
                    <span className={`font-semibold truncate ${isBlank ? 'text-slate-400' : 'text-slate-600'}`}>
                      {entry.playerName}
                    </span>
                    <span
                      className={`font-mono-num font-bold shrink-0 ${
                        isBlank
                          ? 'text-slate-500'
                          : isCrossedOut
                            ? 'text-rose-700'
                            : 'text-emerald-700'
                      }`}
                    >
                      {entry.totalPoints > 0 ? `+${entry.totalPoints} pt${entry.totalPoints === 1 ? '' : 's'}` : '0 pts'}
                    </span>
                  </div>

                  <p
                    className={`font-display text-xl sm:text-2xl font-extrabold leading-tight break-words ${
                      isBlank
                        ? 'italic text-slate-500'
                        : isCrossedOut
                          ? 'line-through decoration-rose-600 decoration-2 text-slate-600'
                          : 'text-slate-950'
                    }`}
                  >
                    {isBlank ? 'Blank' : entry.rawText}
                  </p>

                  <div className={`flex flex-wrap items-center gap-x-2 gap-y-0.5 text-xs font-semibold ${
                    isBlank
                      ? 'text-slate-500'
                      : isCrossedOut
                        ? 'text-rose-700'
                        : 'text-emerald-700'
                  }`}>
                    <span>{getReasonLabel(entry)}</span>
                    {entry.alliterationBonus > 0 && (
                      <>
                        <span aria-hidden="true">·</span>
                        <span className="inline-flex items-center gap-1 text-amber-700">
                          <Sparkles className="h-3 w-3" />
                          Alliteration +{entry.alliterationBonus}
                        </span>
                      </>
                    )}
                  </div>
                </div>

                {/* Host Override, Challenge & Manual Duplicate Controls */}
                {isHost && !isBlank && activeCat && (
                  <div className="flex flex-wrap items-center gap-1.5 pt-2.5 border-t border-slate-300/70">
                    <button
                      type="button"
                      onClick={() =>
                        onOverrideAnswer?.(
                          activeCat.index,
                          entry.playerId,
                          entry.hostOverride === 'approve' ? 'none' : 'approve'
                        )
                      }
                      title="Force Approve (+1)"
                      className={`inline-flex items-center gap-1 rounded-md px-2.5 py-1.5 text-xs font-bold transition-colors cursor-pointer ${
                        entry.hostOverride === 'approve'
                          ? 'bg-emerald-600 text-white'
                          : 'bg-slate-200 text-slate-800 hover:bg-emerald-100'
                      }`}
                    >
                      <Check className="h-3.5 w-3.5" />
                      Valid
                    </button>
                    <button
                      type="button"
                      onClick={() =>
                        onOverrideAnswer?.(
                          activeCat.index,
                          entry.playerId,
                          entry.hostOverride === 'reject' ? 'none' : 'reject'
                        )
                      }
                      title="Force Reject (0 pts)"
                      className={`inline-flex items-center gap-1 rounded-md px-2.5 py-1.5 text-xs font-bold transition-colors cursor-pointer ${
                        entry.hostOverride === 'reject'
                          ? 'bg-rose-600 text-white'
                          : 'bg-slate-200 text-slate-800 hover:bg-rose-100'
                      }`}
                    >
                      <X className="h-3.5 w-3.5" />
                      Reject
                    </button>
                    {!challenge && entry.status === 'valid' && onChallenge && (
                      <button
                        type="button"
                        onClick={() => onChallenge(activeCat.index, entry.playerId)}
                        className="inline-flex items-center gap-1 rounded-md bg-amber-200 px-2.5 py-1.5 text-xs font-bold text-amber-950 hover:bg-amber-300 cursor-pointer"
                      >
                        <AlertTriangle className="h-3.5 w-3.5" />
                        Vote
                      </button>
                    )}
                    {entry.linkedGroupId && onUnlinkDuplicate ? (
                      <button
                        type="button"
                        onClick={() => onUnlinkDuplicate(activeCat.index, entry.playerId)}
                        className="inline-flex items-center gap-1 rounded-md bg-slate-200 px-2 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-300 cursor-pointer"
                        title="Unlink manual duplicate"
                      >
                        <Unlink className="h-3.5 w-3.5" />
                        Unlink
                      </button>
                    ) : (
                      <button
                        type="button"
                        onClick={() => toggleLinkSelect(entry.playerId)}
                        className={`inline-flex items-center gap-1 rounded-md px-2 py-1.5 text-xs font-semibold cursor-pointer ${
                          isSelectedForLink
                            ? 'bg-amber-500 text-slate-950'
                            : 'bg-slate-200 text-slate-700 hover:bg-slate-300'
                        }`}
                        title="Select 2+ cards to mark as near-duplicates"
                      >
                        <Link2 className="h-3.5 w-3.5" />
                        {isSelectedForLink ? 'Selected' : 'Link'}
                      </button>
                    )}
                  </div>
                )}
              </div>
            );
          })}
        </div>

        {/* Bottom Category Quick-Jump Dots */}
        {isHost && (
          <div className="shrink-0 flex flex-wrap items-center justify-between gap-3 pt-2 border-t border-slate-800">
            <div className="flex flex-wrap items-center gap-1.5">
              {sg.reviewCategories.map((c) => {
                const isActive = c.index === sg.reviewCategoryIndex;
                return (
                  <button
                    key={c.index}
                    type="button"
                    disabled={c.skippedEmpty}
                    onClick={() => onReviewNav?.('next', c.index)}
                    className={`h-8 w-8 rounded-lg font-mono-num text-xs font-bold transition-colors ${
                      c.skippedEmpty
                        ? 'bg-slate-900 text-slate-600 line-through cursor-not-allowed'
                        : isActive
                          ? 'bg-amber-400 text-slate-950'
                          : 'bg-slate-800 text-slate-200 hover:bg-slate-700 cursor-pointer'
                    }`}
                    title={c.skippedEmpty ? `${c.prompt} (Skipped — Empty)` : c.prompt}
                  >
                    {c.index + 1}
                  </button>
                );
              })}
            </div>
            {onEndGame && (
              <button
                type="button"
                onClick={onEndGame}
                className="text-xs font-semibold text-slate-400 hover:text-rose-300 cursor-pointer"
              >
                End Match Early
              </button>
            )}
          </div>
        )}
      </div>
    );
  }

  // PHASE 4: ROUND LEADERBOARD
  const isFinalRound = sg.roundNumber >= sg.totalRounds;
  return (
    <div
      className={`mx-auto max-w-4xl w-full flex flex-col gap-5 ${
        isProjector ? 'h-full min-h-0 overflow-hidden py-2' : 'py-4'
      }`}
    >
      <div className="text-center space-y-1.5 shrink-0">
        <p className="text-xs font-semibold text-amber-300">
          Round {sg.roundNumber} of {sg.totalRounds} Complete · Letter {sg.letter}
        </p>
        <h2 className="font-display text-3xl sm:text-4xl font-black text-white">
          Round Standings
        </h2>
      </div>

      <div className="rounded-2xl border border-slate-700/80 bg-[#12192B] overflow-hidden flex-1 min-h-0 flex flex-col">
        <div className="flex items-center justify-between px-5 py-3 border-b border-slate-800 text-xs font-semibold text-slate-400 shrink-0">
          <span>Player</span>
          <div className="flex items-center gap-6">
            <span>This Round</span>
            <span className="w-20 text-right">Total</span>
          </div>
        </div>

        <div className="divide-y divide-slate-800/80 overflow-y-auto">
          {sg.players.map((p, idx) => (
            <div
              key={p.playerId}
              className={`flex items-center justify-between px-5 py-3.5 ${
                idx === 0 ? 'bg-amber-400/10' : ''
              }`}
            >
              <div className="flex items-center gap-3 min-w-0">
                <span className="font-mono-num text-sm font-bold text-amber-300 w-7 shrink-0">
                  #{idx + 1}
                </span>
                {idx === 0 && <Trophy className="h-4 w-4 text-amber-400 shrink-0" />}
                <span className="font-display text-lg font-bold text-white truncate">
                  {p.playerName}
                </span>
                {p.isSpectator && (
                  <span className="text-xs text-slate-400 shrink-0">Joining next round</span>
                )}
              </div>

              <div className="flex items-center gap-6 shrink-0 font-mono-num">
                <span className="text-sm font-bold text-emerald-400">
                  +{p.roundScore}
                </span>
                <span className="w-20 text-right text-lg font-black text-white">
                  {p.score} pts
                </span>
              </div>
            </div>
          ))}
        </div>
      </div>

      {isHost && (
        <div className="shrink-0 flex flex-wrap items-center justify-center gap-3">
          {onNextRound && (
            <button
              type="button"
              onClick={onNextRound}
              className="inline-flex items-center gap-2 rounded-xl bg-amber-400 px-6 py-3.5 text-sm font-black text-slate-950 hover:bg-amber-300 transition-colors cursor-pointer"
            >
              {isFinalRound ? <Trophy className="h-4 w-4" /> : <RotateCcw className="h-4 w-4" />}
              {isFinalRound ? 'Show Winner’s Podium' : `Roll Round ${sg.roundNumber + 1}`}
            </button>
          )}
          {onEndGame && !isFinalRound && (
            <button
              type="button"
              onClick={onEndGame}
              className="inline-flex items-center gap-2 rounded-xl border border-slate-700 bg-slate-900 px-4 py-3.5 text-xs font-semibold text-slate-300 hover:bg-slate-800 cursor-pointer"
            >
              <XCircle className="h-4 w-4 text-rose-400" />
              Finish Match Now
            </button>
          )}
        </div>
      )}
    </div>
  );
};
