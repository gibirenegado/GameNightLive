import React, { useEffect, useRef, useState } from 'react';
import {
  AlertTriangle,
  CheckCircle2,
  Lock,
  LogOut,
  Sparkles,
  ThumbsDown,
  ThumbsUp,
  Trophy,
  Unlock,
} from 'lucide-react';
import type { LiveSessionState } from '../types';
import { CountdownBadge } from './CountdownBadge';
import { ScattergoriesDie } from './ScattergoriesDie';

interface PlayerScattergoriesViewProps {
  session: LiveSessionState;
  playerId: string;
  onUpdateAnswers: (answers: string[]) => void;
  onLockIn: (answers: string[], unlock?: boolean) => void;
  onChallenge: (categoryIndex: number, targetPlayerId: string) => void;
  onVoteChallenge: (vote: 'valid' | 'invalid') => void;
  onLeaveSession: () => void;
}

export const PlayerScattergoriesView: React.FC<PlayerScattergoriesViewProps> = ({
  session,
  playerId,
  onUpdateAnswers,
  onLockIn,
  onChallenge,
  onVoteChallenge,
  onLeaveSession,
}) => {
  const sg = session.scattergories;
  const me = session.players.find((p) => p.id === playerId);
  const [draft, setDraft] = useState<string[]>([]);
  const lastRoundSyncedRef = useRef<number>(-1);
  const debounceTimerRef = useRef<number | null>(null);

  // Sync & restore saved draft answers on round start or phone reconnection/refresh
  useEffect(() => {
    if (!sg) return;
    const expectedLen = sg.categories.length;
    if (expectedLen === 0) return;

    const serverAnswers = sg.myAnswers || [];
    const normalizedServer = Array.from({ length: expectedLen }, (_, i) => serverAnswers[i] ?? '');

    if (lastRoundSyncedRef.current !== sg.roundNumber) {
      lastRoundSyncedRef.current = sg.roundNumber;
      setDraft(normalizedServer);
      return;
    }

    // When locked in or reconnecting with empty local draft, restore from server state
    setDraft((prev) => {
      if (sg.myLockedIn || prev.length !== expectedLen) {
        return normalizedServer;
      }
      const localHasText = prev.some((v) => v.trim().length > 0);
      const serverHasText = normalizedServer.some((v) => v.trim().length > 0);
      if (!localHasText && serverHasText) {
        return normalizedServer;
      }
      return prev;
    });
  }, [sg?.roundNumber, sg?.categories.length, sg?.myLockedIn, sg?.myAnswers]);

  useEffect(() => {
    return () => {
      if (debounceTimerRef.current !== null) {
        window.clearTimeout(debounceTimerRef.current);
      }
    };
  }, []);

  if (!sg) return null;

  const handleAnswerChange = (index: number, value: string) => {
    const next = [...draft];
    next[index] = value;
    setDraft(next);

    if (debounceTimerRef.current !== null) {
      window.clearTimeout(debounceTimerRef.current);
    }
    debounceTimerRef.current = window.setTimeout(() => {
      onUpdateAnswers(next);
    }, 220);
  };

  const handleToggleLock = () => {
    if (debounceTimerRef.current !== null) {
      window.clearTimeout(debounceTimerRef.current);
      debounceTimerRef.current = null;
    }
    onLockIn(draft, sg.myLockedIn);
  };

  // LOBBY
  if (session.phase === 'lobby') {
    return (
      <div className="mx-auto max-w-md px-4 py-8 space-y-5">
        <div className="rounded-2xl border border-amber-200/30 bg-[#FBF7EE] text-slate-900 p-6 text-center space-y-3 shadow-xl">
          <p className="text-xs font-semibold text-rose-700">
            PIN {session.pin} · Scattergories
          </p>
          <h2 className="font-display text-2xl font-black text-slate-950">
            Welcome, {me?.name || 'Player'}
          </h2>
          <p className="text-sm text-slate-700">
            {sg.totalRounds} Rounds · {sg.settings.categoriesPerRound} Categories · {sg.settings.timerDurationSec}s Timer
          </p>
          <p className="text-xs text-slate-500 pt-2">
            Waiting for the host to roll the letter die...
          </p>
        </div>

        <div className="flex justify-center">
          <button
            type="button"
            onClick={onLeaveSession}
            className="inline-flex items-center gap-2 rounded-lg border border-slate-800 px-4 py-2 text-xs font-medium text-slate-400 hover:bg-slate-900 hover:text-white"
          >
            <LogOut className="h-3.5 w-3.5" />
            Leave Game Room
          </button>
        </div>
      </div>
    );
  }

  // DIE ROLL
  if (session.phase === 'scatter_roll') {
    return (
      <div className="mx-auto max-w-md px-4 py-8 space-y-5 text-center">
        <p className="text-xs font-semibold text-amber-300">
          Round {sg.roundNumber} of {sg.totalRounds}
        </p>
        <h2 className="font-display text-3xl font-black text-white">
          Rolling the Die...
        </h2>
        <ScattergoriesDie
          letter={sg.letter}
          rolling
          rollNonce={sg.rollNonce}
          letterPool={sg.settings.letterPool}
          size="md"
        />
        {sg.myIsSpectator && (
          <p className="text-xs text-amber-300">
            You joined mid-round. You will play starting next round!
          </p>
        )}
      </div>
    );
  }

  // ANSWERING PHASE (Pinned Sticky Header + Clipboard Ruled Inputs)
  if (session.phase === 'scatter_answering') {
    const filledCount = draft.filter((a) => a.trim().length > 0).length;

    return (
      <div className="mx-auto max-w-lg pb-12">
        {/* Compact Sticky Header (stays well under 15% of mobile viewport height) */}
        <div className="sticky top-16 z-20 -mx-4 px-4 py-2.5 bg-[#0E1525]/95 backdrop-blur-md border-b border-slate-700/80 flex items-center justify-between gap-3">
          <div className="flex items-center gap-3 min-w-0">
            <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-amber-400 font-display text-2xl font-black text-slate-950 shadow">
              {sg.letter}
            </div>
            <div className="min-w-0">
              <p className="text-xs font-semibold text-white truncate">
                Round {sg.roundNumber}/{sg.totalRounds} · {filledCount}/{sg.categories.length}
              </p>
              <p className="text-[11px] text-slate-400 truncate">
                {sg.myLockedIn ? 'Answers locked in' : 'Auto-saving as you type'}
              </p>
            </div>
          </div>
          <CountdownBadge
            timerEndsAt={sg.timerEndsAt}
            pausedSecondsLeft={sg.timerPausedRemainingSec}
            playTicks={false}
            urgentThresholdSec={10}
          />
        </div>

        {sg.myIsSpectator ? (
          <div className="mt-6 rounded-2xl border border-slate-700 bg-[#12192B] p-6 text-center space-y-2">
            <h3 className="font-display text-xl font-bold text-white">
              Spectating This Round
            </h3>
            <p className="text-sm text-slate-300">
              You joined after Round {sg.roundNumber} began. Hang tight—you will automatically receive an answer sheet in Round {sg.roundNumber + 1}!
            </p>
          </div>
        ) : (
          <div className="mt-4 space-y-4">
            {/* Clipboard Answer Sheet */}
            <div className="rounded-2xl border border-amber-200/40 bg-[#FBF7EE] text-slate-900 shadow-2xl overflow-hidden">
              <div className="bg-[#1F2937] px-4 py-2.5 flex items-center justify-between text-xs text-slate-200">
                <span className="font-semibold">
                  {me?.name || 'Player'}&apos;s Answer Sheet
                </span>
                <span className="font-mono-num text-amber-300 font-bold">
                  Letter {sg.letter}
                </span>
              </div>

              <div className="divide-y divide-slate-300/80">
                {sg.categories.map((cat, idx) => {
                  const val = draft[idx] ?? '';
                  const startsRight =
                    Boolean(val.trim()) &&
                    sg.letter &&
                    val
                      .trim()
                      .replace(/^(the|a|an)\s+/i, '')
                      .charAt(0)
                      .toUpperCase() === sg.letter.toUpperCase();

                  return (
                    <div key={idx} className="px-4 py-3 flex items-start gap-3">
                      <span className="mt-0.5 font-mono-num text-xs font-bold text-rose-700 w-5 shrink-0">
                        {idx + 1}.
                      </span>
                      <div className="flex-1 min-w-0 space-y-1.5">
                        <label
                          htmlFor={`scatter-cat-${idx}`}
                          className="block text-xs font-bold text-slate-700 leading-snug"
                        >
                          {cat}
                        </label>
                        <input
                          id={`scatter-cat-${idx}`}
                          type="text"
                          maxLength={80}
                          disabled={sg.myLockedIn || sg.timerPaused}
                          value={val}
                          onChange={(e) => handleAnswerChange(idx, e.target.value)}
                          placeholder={`Starts with ${sg.letter}...`}
                          autoComplete="off"
                          className={`w-full border-b-2 bg-transparent pb-1.5 text-base font-semibold text-slate-950 placeholder:text-slate-400 focus:outline-none disabled:opacity-65 ${
                            startsRight
                              ? 'border-emerald-600 focus:border-emerald-700'
                              : 'border-slate-300 focus:border-amber-500'
                          }`}
                        />
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Lock In Button */}
            <button
              type="button"
              onClick={handleToggleLock}
              className={`w-full min-h-[52px] inline-flex items-center justify-center gap-2 rounded-xl px-5 py-3.5 text-sm font-black transition-colors cursor-pointer ${
                sg.myLockedIn
                  ? 'border border-slate-700 bg-slate-900 text-amber-300 hover:bg-slate-800'
                  : 'bg-emerald-600 text-white hover:bg-emerald-500 shadow-lg'
              }`}
            >
              {sg.myLockedIn ? (
                <>
                  <Unlock className="h-4 w-4" />
                  Locked In — Tap to Edit
                </>
              ) : (
                <>
                  <Lock className="h-4 w-4" />
                  Lock In Answers ({filledCount}/{sg.categories.length})
                </>
              )}
            </button>
          </div>
        )}
      </div>
    );
  }

  // REVIEW & GROUP CHALLENGE VOTING
  if (session.phase === 'scatter_review') {
    const activeCat = sg.reviewCategories[sg.reviewCategoryIndex];
    const ch = sg.activeChallenge;
    const isMyAnswerChallenged = Boolean(ch && ch.targetPlayerId === playerId);

    return (
      <div className="mx-auto max-w-lg pb-12 space-y-4">
        {/* Compact Sticky Header */}
        <div className="sticky top-16 z-20 -mx-4 px-4 py-2.5 bg-[#0E1525]/95 backdrop-blur-md border-b border-slate-700/80 flex items-center justify-between gap-3">
          <div className="flex items-center gap-2.5 min-w-0">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-amber-400 font-display text-xl font-black text-slate-950">
              {sg.letter}
            </div>
            <div className="min-w-0">
              <p className="text-[11px] font-semibold text-amber-300">
                Review · Category #{(activeCat?.index ?? 0) + 1}
              </p>
              <p className="text-xs font-bold text-white truncate">
                {activeCat?.prompt}
              </p>
            </div>
          </div>
          <span className="font-mono-num text-sm font-black text-amber-300 shrink-0">
            {me?.score ?? 0} pts
          </span>
        </div>

        {/* Active 10-Second Challenge Vote Card */}
        {ch && (
          <div className="rounded-2xl border-2 border-amber-400 bg-[#1B243B] p-4 space-y-3 shadow-xl">
            <div className="flex items-center justify-between gap-2">
              <span className="text-xs font-semibold text-amber-300 inline-flex items-center gap-1.5">
                <AlertTriangle className="h-4 w-4" />
                Vote: {ch.targetPlayerName}&apos;s Answer
              </span>
              {!ch.resolvedOutcome && (
                <CountdownBadge timerEndsAt={ch.endsAt} playTicks={false} />
              )}
            </div>

            <p className="font-display text-2xl font-black text-white">
              &ldquo;{ch.answerText}&rdquo;
            </p>

            {ch.resolvedOutcome ? (
              <div
                className={`rounded-xl py-3 text-center text-sm font-black ${
                  ch.resolvedOutcome === 'valid'
                    ? 'bg-emerald-500 text-slate-950'
                    : 'bg-rose-600 text-white'
                }`}
              >
                {ch.resolvedOutcome === 'valid' ? 'Majority: VALID (+1 pt)' : 'Majority: INVALID (0 pts)'}
              </div>
            ) : isMyAnswerChallenged ? (
              <p className="text-xs text-slate-300 text-center py-2">
                Other players are voting on your answer...
              </p>
            ) : (
              <div className="grid grid-cols-2 gap-2.5">
                <button
                  type="button"
                  onClick={() => onVoteChallenge('valid')}
                  className={`min-h-[48px] inline-flex items-center justify-center gap-2 rounded-xl text-sm font-black cursor-pointer ${
                    sg.myChallengeVote === 'valid'
                      ? 'bg-emerald-500 text-slate-950 ring-2 ring-white'
                      : 'bg-emerald-600/25 border border-emerald-500/50 text-emerald-200 hover:bg-emerald-600/40'
                  }`}
                >
                  <ThumbsUp className="h-4 w-4" />
                  Valid
                </button>
                <button
                  type="button"
                  onClick={() => onVoteChallenge('invalid')}
                  className={`min-h-[48px] inline-flex items-center justify-center gap-2 rounded-xl text-sm font-black cursor-pointer ${
                    sg.myChallengeVote === 'invalid'
                      ? 'bg-rose-600 text-white ring-2 ring-white'
                      : 'bg-rose-600/25 border border-rose-500/50 text-rose-200 hover:bg-rose-600/40'
                  }`}
                >
                  <ThumbsDown className="h-4 w-4" />
                  Invalid
                </button>
              </div>
            )}
          </div>
        )}

        {/* Answer List for This Category */}
        <div className="space-y-2.5">
          {(activeCat?.answers || []).map((entry) => {
            const isCrossedOut = entry.status === 'duplicate' || entry.status === 'invalid';
            const isBlank = entry.status === 'blank';
            const canChallenge =
              !sg.myIsSpectator &&
              !ch &&
              entry.status === 'valid' &&
              entry.playerId !== playerId;

            return (
              <div
                key={entry.playerId}
                className={`rounded-xl border px-4 py-3 flex items-center justify-between gap-3 ${
                  isBlank
                    ? 'border-slate-800 bg-slate-900/50 text-slate-500'
                    : isCrossedOut
                      ? 'border-rose-400/50 bg-[#FDF2F2] text-slate-900'
                      : 'border-emerald-500/50 bg-[#FBF7EE] text-slate-900'
                }`}
              >
                <div className="min-w-0">
                  <p className={`text-xs font-semibold ${isBlank ? 'text-slate-500' : 'text-slate-600'}`}>
                    {entry.playerName}
                    {entry.playerId === playerId ? ' (You)' : ''}
                  </p>
                  <p
                    className={`font-display text-lg font-extrabold truncate ${
                      isBlank
                        ? 'italic text-slate-500'
                        : isCrossedOut
                          ? 'line-through decoration-rose-600 text-slate-600'
                          : 'text-slate-950'
                    }`}
                  >
                    {isBlank ? 'Blank' : entry.rawText}
                  </p>
                  {!isBlank && entry.alliterationBonus > 0 && (
                    <p className="text-[11px] font-bold text-amber-700 inline-flex items-center gap-1">
                      <Sparkles className="h-3 w-3" />
                      Alliteration +{entry.alliterationBonus}
                    </p>
                  )}
                </div>

                <div className="shrink-0 flex flex-col items-end gap-1">
                  <span
                    className={`font-mono-num text-xs font-bold ${
                      isBlank
                        ? 'text-slate-500'
                        : isCrossedOut
                          ? 'text-rose-700'
                          : 'text-emerald-700'
                    }`}
                  >
                    {entry.status === 'duplicate'
                      ? '0 (Dup)'
                      : entry.status === 'invalid'
                        ? '0 pts'
                        : entry.status === 'blank'
                          ? '0'
                          : `+${entry.totalPoints}`}
                  </span>
                  {canChallenge && (
                    <button
                      type="button"
                      onClick={() => onChallenge(activeCat.index, entry.playerId)}
                      className="rounded-md bg-amber-400 px-2.5 py-1 text-[11px] font-black text-slate-950 hover:bg-amber-300 cursor-pointer"
                    >
                      Challenge!
                    </button>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </div>
    );
  }

  // ROUND LEADERBOARD / GAME OVER
  const myRank = sg.players.findIndex((p) => p.playerId === playerId) + 1;
  const myEntry = sg.players.find((p) => p.playerId === playerId);
  const mySuperlatives = sg.superlatives.filter((s) => s.playerId === playerId);

  return (
    <div className="mx-auto max-w-md px-4 py-8 space-y-5 text-center">
      <div className="rounded-2xl border border-amber-400/50 bg-[#12192B] p-6 space-y-3 shadow-xl">
        <Trophy className="mx-auto h-10 w-10 text-amber-400" />
        <p className="text-xs font-semibold text-amber-300">
          {session.phase === 'game_over' ? 'Final Results' : `Round ${sg.roundNumber} Complete`}
        </p>
        <h2 className="font-display text-3xl font-black text-white">
          {myRank > 0 ? `#${myRank} Place` : me?.name}
        </h2>
        <p className="font-mono-num text-2xl font-extrabold text-emerald-400">
          {myEntry?.score ?? 0} pts
          {session.phase === 'scatter_round_leaderboard' && myEntry && myEntry.roundScore > 0 && (
            <span className="ml-2 text-sm text-amber-300">(+{myEntry.roundScore} this round)</span>
          )}
        </p>

        {mySuperlatives.length > 0 && (
          <div className="pt-3 border-t border-slate-800 space-y-1.5">
            {mySuperlatives.map((s) => (
              <div
                key={s.id}
                className="inline-flex items-center gap-1.5 text-xs font-bold text-amber-300 mx-1"
              >
                <CheckCircle2 className="h-3.5 w-3.5" />
                {s.title} · {s.statLabel}
              </div>
            ))}
          </div>
        )}
      </div>

      <button
        type="button"
        onClick={onLeaveSession}
        className="inline-flex items-center gap-2 rounded-lg border border-slate-800 px-4 py-2 text-xs font-medium text-slate-400 hover:bg-slate-900 hover:text-white"
      >
        <LogOut className="h-3.5 w-3.5" />
        Leave Game Room
      </button>
    </div>
  );
};
