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
  onUpdateAnswer: (index: number, value: string) => void;
  onSubmitQuestion: (index: number, value: string, unlock?: boolean) => void;
  onChallenge: (categoryIndex: number, targetPlayerId: string) => void;
  onVoteChallenge: (vote: 'valid' | 'invalid') => void;
  onLeaveSession: () => void;
}

export const PlayerScattergoriesView: React.FC<PlayerScattergoriesViewProps> = ({
  session,
  playerId,
  onUpdateAnswer,
  onSubmitQuestion,
  onChallenge,
  onVoteChallenge,
  onLeaveSession,
}) => {
  const sg = session.scattergories;
  const me = session.players.find((p) => p.id === playerId);
  const [value, setValue] = useState('');
  const lastSyncKeyRef = useRef<string>('');
  const debounceTimerRef = useRef<number | null>(null);
  const inputRef = useRef<HTMLInputElement | null>(null);

  const currentQuestionIndex = sg?.currentQuestionIndex ?? 0;

  // Sync draft answer whenever round or active question changes, or on reconnect
  useEffect(() => {
    if (!sg || session.phase !== 'scatter_answering') return;
    const key = `${sg.roundNumber}:${currentQuestionIndex}`;
    const serverVal = sg.myAnswers?.[currentQuestionIndex] ?? '';

    if (lastSyncKeyRef.current !== key) {
      if (debounceTimerRef.current !== null) {
        window.clearTimeout(debounceTimerRef.current);
        debounceTimerRef.current = null;
      }
      lastSyncKeyRef.current = key;
      setValue(serverVal);
      if (!sg.myCurrentSubmitted && !sg.myIsSpectator) {
        window.setTimeout(() => {
          inputRef.current?.focus();
        }, 60);
      }
      return;
    }

    if (sg.myCurrentSubmitted) {
      setValue(serverVal);
    } else if (!value && serverVal) {
      setValue(serverVal);
    }
  }, [
    sg?.roundNumber,
    currentQuestionIndex,
    session.phase,
    sg?.myCurrentSubmitted,
    sg?.myIsSpectator,
    sg?.myAnswers,
  ]);

  useEffect(() => {
    return () => {
      if (debounceTimerRef.current !== null) {
        window.clearTimeout(debounceTimerRef.current);
      }
    };
  }, []);

  if (!sg) return null;

  const handleAnswerChange = (nextVal: string) => {
    setValue(nextVal);
    if (debounceTimerRef.current !== null) {
      window.clearTimeout(debounceTimerRef.current);
    }
    const idx = currentQuestionIndex;
    debounceTimerRef.current = window.setTimeout(() => {
      onUpdateAnswer(idx, nextVal);
    }, 180);
  };

  const handleSubmitOrEdit = (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    if (debounceTimerRef.current !== null) {
      window.clearTimeout(debounceTimerRef.current);
      debounceTimerRef.current = null;
    }
    onSubmitQuestion(currentQuestionIndex, value, sg.myCurrentSubmitted);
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
            {sg.totalRounds} Rounds · {sg.settings.categoriesPerRound} Questions · {sg.settings.questionTimerSec ?? sg.settings.timerDurationSec}s / Question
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

  // ANSWERING PHASE (One Question at a Time)
  if (session.phase === 'scatter_answering') {
    const qIdx = Math.max(0, Math.min(currentQuestionIndex, Math.max(0, sg.categories.length - 1)));
    const prompt = sg.categories[qIdx] || '';
    const activePlayers = sg.players.filter((p) => !p.isSpectator);
    const readyCount = activePlayers.filter((p) => p.currentQuestionSubmitted).length;
    const startsRight =
      Boolean(value.trim()) &&
      Boolean(sg.letter) &&
      value
        .trim()
        .replace(/^(the|a|an)\s+/i, '')
        .charAt(0)
        .toUpperCase() === sg.letter!.toUpperCase();

    return (
      <div className="mx-auto max-w-lg pb-12">
        {/* Compact Sticky Header (under 15% of mobile viewport height) */}
        <div className="sticky top-16 z-20 -mx-4 px-4 py-2.5 bg-[#0E1525]/95 backdrop-blur-md border-b border-slate-700/80 flex items-center justify-between gap-3">
          <div className="flex items-center gap-3 min-w-0">
            <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-amber-400 font-display text-2xl font-black text-slate-950 shadow">
              {sg.letter}
            </div>
            <div className="min-w-0">
              <p className="text-xs font-semibold text-white truncate font-mono-num">
                Q{qIdx + 1}/{sg.categories.length} · Rd {sg.roundNumber}/{sg.totalRounds}
              </p>
              <p className="text-[11px] text-slate-400 truncate font-mono-num">
                {sg.questionTransitioning
                  ? 'All players answered!'
                  : `${readyCount}/${activePlayers.length} submitted`}
              </p>
            </div>
          </div>
          {sg.questionTransitioning ? (
            <span className="text-xs font-black text-emerald-400 whitespace-nowrap">
              Next...
            </span>
          ) : (
            <CountdownBadge
              timerEndsAt={sg.timerEndsAt}
              pausedSecondsLeft={sg.timerPausedRemainingSec}
              playTicks={false}
              urgentThresholdSec={5}
            />
          )}
        </div>

        {sg.myIsSpectator ? (
          <div className="mt-6 rounded-2xl border border-slate-700 bg-[#12192B] p-6 text-center space-y-2">
            <h3 className="font-display text-xl font-bold text-white">
              Spectating This Round
            </h3>
            <p className="text-sm text-slate-300">
              You joined after Round {sg.roundNumber} began. Hang tight—you will automatically join Round {sg.roundNumber + 1}!
            </p>
          </div>
        ) : (
          <form onSubmit={handleSubmitOrEdit} className="mt-5 space-y-4">
            {/* Single Focused Ivory Prompt Card */}
            <div className="rounded-2xl border border-amber-200/40 bg-[#FBF7EE] text-slate-900 shadow-2xl overflow-hidden">
              <div className="bg-[#1F2937] px-4 py-2.5 flex items-center justify-between text-xs text-slate-200">
                <span className="font-semibold truncate">{me?.name || 'Player'}</span>
                <span className="font-mono-num text-amber-300 font-bold whitespace-nowrap">
                  Letter {sg.letter} · #{qIdx + 1}
                </span>
              </div>

              <div className="p-5 sm:p-6 space-y-5">
                <h3 className="font-display text-2xl sm:text-3xl font-black text-slate-950 leading-tight text-balance">
                  {prompt}
                </h3>

                <div className="space-y-2">
                  <input
                    ref={inputRef}
                    type="text"
                    maxLength={80}
                    disabled={sg.myCurrentSubmitted || sg.timerPaused || sg.questionTransitioning}
                    value={value}
                    onChange={(e) => handleAnswerChange(e.target.value)}
                    placeholder={`Starts with ${sg.letter}...`}
                    autoComplete="off"
                    autoCapitalize="words"
                    enterKeyHint="send"
                    className={`w-full border-b-2 bg-transparent pb-2 text-xl font-bold text-slate-950 placeholder:text-slate-400 focus:outline-none disabled:opacity-70 ${
                      startsRight
                        ? 'border-emerald-600 focus:border-emerald-700'
                        : 'border-slate-300 focus:border-amber-500'
                    }`}
                  />
                  <p className="text-xs text-slate-500">
                    {sg.timerPaused
                      ? 'Timer paused by host.'
                      : sg.questionTransitioning
                        ? 'Moving to the next category...'
                        : sg.myCurrentSubmitted
                          ? `Submitted! Waiting for others (${readyCount}/${activePlayers.length}).`
                          : startsRight
                            ? `Starts with "${sg.letter}" — tap Submit when ready.`
                            : 'Auto-saves as you type so timeouts keep your draft.'}
                  </p>
                </div>
              </div>
            </div>

            {/* Submit / Edit Action Button */}
            {sg.questionTransitioning ? (
              <div className="w-full min-h-[52px] inline-flex items-center justify-center gap-2 rounded-xl bg-emerald-600 px-5 py-3.5 text-sm font-black text-white">
                <CheckCircle2 className="h-5 w-5" />
                Everyone Answered!
              </div>
            ) : sg.myCurrentSubmitted ? (
              <button
                type="submit"
                className="w-full min-h-[52px] inline-flex items-center justify-center gap-2 rounded-xl border border-slate-700 bg-slate-900 px-5 py-3.5 text-sm font-black text-amber-300 hover:bg-slate-800 transition-colors cursor-pointer"
              >
                <Unlock className="h-4 w-4" />
                Submitted — Tap to Edit
              </button>
            ) : (
              <button
                type="submit"
                disabled={sg.timerPaused}
                className="w-full min-h-[52px] inline-flex items-center justify-center gap-2 rounded-xl bg-emerald-600 px-5 py-3.5 text-sm font-black text-white hover:bg-emerald-500 shadow-lg disabled:opacity-50 transition-colors cursor-pointer"
              >
                <Lock className="h-4 w-4" />
                {value.trim() ? 'Submit Answer' : 'Pass / Skip Question'}
              </button>
            )}

            {/* Question Progress Strip */}
            <div className="flex flex-wrap items-center justify-center gap-1.5 pt-2">
              {sg.categories.map((_, idx) => {
                const isDone = idx < qIdx;
                const isCurrent = idx === qIdx;
                return (
                  <span
                    key={idx}
                    className={`h-2 rounded-full transition-all ${
                      isCurrent
                        ? 'w-6 bg-amber-400'
                        : isDone
                          ? 'w-2 bg-emerald-500'
                          : 'w-2 bg-slate-700'
                    }`}
                  />
                );
              })}
            </div>
          </form>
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
