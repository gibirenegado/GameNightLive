import React, { useEffect, useState } from 'react';
import {
  ArrowRight,
  Award,
  BarChart3,
  CheckCircle2,
  Crown,
  DoorOpen,
  Eye,
  Flag,
  Lock,
  PhoneCall,
  RefreshCw,
  ShieldCheck,
  Sparkles,
  Split,
  Trophy,
  UserCheck,
  XCircle,
  Zap,
} from 'lucide-react';
import type { LiveSessionState } from '../types';
import { formatPeso } from '../utils/format';
import { CountdownBadge } from './CountdownBadge';

interface MillionaireArenaProps {
  session: LiveSessionState;
  isHost: boolean;
  isProjector?: boolean;
  onSelectHotSeat?: (playerId: string) => void;
  onOpenFastestFinger?: () => void;
  onLockAnswer?: (optionIndex: number) => void;
  onRevealResult?: () => void;
  onNextQuestion?: () => void;
  onWalkAway?: () => void;
  onEndRound?: () => void;
  onUseLifeline?: (lifeline: 'fifty_fifty' | 'phone_friend' | 'ask_audience') => void;
  onCloseAudiencePoll?: () => void;
  onNewContestant?: (playerId: string) => void;
  onEndGame?: () => void;
}

const OPTION_LETTERS = ['A', 'B', 'C', 'D'] as const;

export const MillionaireArena: React.FC<MillionaireArenaProps> = ({
  session,
  isHost,
  isProjector = false,
  onSelectHotSeat,
  onOpenFastestFinger,
  onLockAnswer,
  onRevealResult,
  onNextQuestion,
  onWalkAway,
  onEndRound,
  onUseLifeline,
  onCloseAudiencePoll,
  onNewContestant,
  onEndGame,
}) => {
  const m = session.millionaire;
  const [selectedNextPlayerId, setSelectedNextPlayerId] = useState<string>(
    m?.hotSeatPlayerId || session.players[0]?.id || ''
  );

  useEffect(() => {
    if (!selectedNextPlayerId && session.players.length > 0) {
      setSelectedNextPlayerId(m?.hotSeatPlayerId || session.players[0].id);
    }
  }, [session.players, m?.hotSeatPlayerId, selectedNextPlayerId]);

  if (!m) return null;

  const hotSeatPlayer = session.players.find((p) => p.id === m.hotSeatPlayerId);
  const q = m.activeQuestion;
  const playingForAmount = m.ladder[m.currentQuestionIndex] || 0;
  const isFinalQuestion = m.currentQuestionIndex >= m.totalQuestions - 1;
  const isRunEnded =
    m.outcome === 'wrong' || m.outcome === 'walked_away' || m.outcome === 'millionaire';

  const totalAudienceVotes = m.audiencePoll
    ? m.audiencePoll.votes.reduce((sum, v) => sum + v, 0)
    : 0;

  return (
    <div
      className={
        isProjector ? 'mx-auto w-full max-w-7xl h-full flex flex-col min-h-0' : 'mx-auto max-w-7xl space-y-6'
      }
    >
      <div
        className={`grid grid-cols-1 lg:grid-cols-12 ${
          isProjector ? 'flex-1 min-h-0 gap-3.5 items-stretch' : 'gap-6 items-start'
        }`}
      >
        {/* Main Broadcast Stage */}
        <div
          className={`lg:col-span-8 ${
            isProjector ? 'flex flex-col justify-between gap-2.5 min-h-0' : 'space-y-5'
          }`}
        >
          {/* Contestant & Winnings Status Strip */}
          <div
            className={`rounded-xl border-2 border-indigo-400/50 bg-gradient-to-r from-[#0E1A5C] via-[#060B32] to-[#0E1A5C] flex flex-wrap items-center justify-between gap-3 shadow-xl ${
              isProjector ? 'p-3 shrink-0' : 'p-4 sm:p-5 gap-4'
            }`}
          >
            <div className="flex items-center gap-3 min-w-0">
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-amber-400/40 bg-amber-400/15 text-amber-300">
                <Crown className="h-5 w-5" />
              </div>
              <div className="min-w-0">
                <p className="text-[11px] font-semibold uppercase tracking-wider text-amber-300">
                  Hot Seat Contestant
                </p>
                <p className="font-display text-lg sm:text-xl font-bold text-white truncate">
                  {hotSeatPlayer ? hotSeatPlayer.name : 'Open Hot Seat'}
                </p>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-4 sm:gap-6">
              <div className="text-left sm:text-right">
                <p className="text-[11px] font-medium text-slate-400">
                  Question {m.currentQuestionIndex + 1} of {m.totalQuestions}
                </p>
                <p className="font-mono-num text-lg font-extrabold text-amber-300">
                  For {formatPeso(playingForAmount)}
                </p>
              </div>

              <div className="text-left sm:text-right border-l border-slate-800 pl-4">
                <p className="text-[11px] font-medium text-slate-400">Banked</p>
                <p className="font-mono-num text-base font-bold text-emerald-300">
                  {formatPeso(m.currentWinnings)}
                </p>
              </div>

              <div className="text-left sm:text-right border-l border-slate-800 pl-4">
                <p className="text-[11px] font-medium text-slate-400 flex items-center gap-1">
                  <ShieldCheck className="h-3.5 w-3.5 text-amber-400" />
                  Safe Haven
                </p>
                <p className="font-mono-num text-base font-bold text-slate-200">
                  {formatPeso(m.guaranteedWinnings)}
                </p>
              </div>

              <CountdownBadge timerEndsAt={m.questionTimerEndsAt} playTicks label="Clock" />
            </div>
          </div>

          {/* Fastest Finger First Banner */}
          {m.fastestFingerOpen && (
            <div
              className={`rounded-xl border-2 border-emerald-400 bg-emerald-500/15 text-center space-y-1 animate-pulse shrink-0 ${
                isProjector ? 'p-2.5' : 'p-4'
              }`}
            >
              <p className="font-display text-lg font-extrabold text-emerald-300 flex items-center justify-center gap-2">
                <Zap className="h-5 w-5" />
                FASTEST FINGER FIRST OPEN!
              </p>
              <p className="text-xs text-emerald-100">
                Contestants: tap BUZZ on your phones now to claim the Hot Seat!
              </p>
            </div>
          )}

          {/* Lifelines Strip */}
          <div className={`grid grid-cols-3 gap-3 shrink-0`}>
            <button
              type="button"
              disabled={
                !isHost ||
                m.lifelines.fiftyFiftyUsed ||
                m.lockedOptionIndex !== null ||
                m.resultRevealed
              }
              onClick={() => onUseLifeline?.('fifty_fifty')}
              className={`rounded-xl border px-3 flex flex-col sm:flex-row items-center justify-center gap-2 text-xs sm:text-sm font-bold transition-all ${
                isProjector ? 'py-2' : 'py-3'
              } ${
                m.lifelines.fiftyFiftyUsed
                  ? 'border-slate-800 bg-slate-900/50 text-slate-600 line-through cursor-not-allowed'
                  : isHost && m.lockedOptionIndex === null && !m.resultRevealed
                    ? 'border-blue-500/50 bg-blue-950/70 text-amber-300 hover:border-amber-400 hover:bg-blue-900/70 cursor-pointer'
                    : 'border-blue-800/50 bg-blue-950/40 text-amber-300'
              }`}
            >
              <Split className="h-4 w-4 shrink-0" />
              <span>50 : 50</span>
            </button>

            <button
              type="button"
              disabled={
                !isHost ||
                m.lifelines.phoneFriendUsed ||
                m.lockedOptionIndex !== null ||
                m.resultRevealed
              }
              onClick={() => onUseLifeline?.('phone_friend')}
              className={`rounded-xl border px-3 flex flex-col sm:flex-row items-center justify-center gap-2 text-xs sm:text-sm font-bold transition-all ${
                isProjector ? 'py-2' : 'py-3'
              } ${
                m.lifelines.phoneFriendUsed
                  ? 'border-slate-800 bg-slate-900/50 text-slate-600 line-through cursor-not-allowed'
                  : isHost && m.lockedOptionIndex === null && !m.resultRevealed
                    ? 'border-blue-500/50 bg-blue-950/70 text-amber-300 hover:border-amber-400 hover:bg-blue-900/70 cursor-pointer'
                    : 'border-blue-800/50 bg-blue-950/40 text-amber-300'
              }`}
            >
              <PhoneCall className="h-4 w-4 shrink-0" />
              <span>Phone a Friend</span>
            </button>

            <button
              type="button"
              disabled={
                !isHost ||
                m.lifelines.askAudienceUsed ||
                m.lockedOptionIndex !== null ||
                m.resultRevealed
              }
              onClick={() => onUseLifeline?.('ask_audience')}
              className={`rounded-xl border px-3 flex flex-col sm:flex-row items-center justify-center gap-2 text-xs sm:text-sm font-bold transition-all ${
                isProjector ? 'py-2' : 'py-3'
              } ${
                m.lifelines.askAudienceUsed
                  ? 'border-slate-800 bg-slate-900/50 text-slate-600 line-through cursor-not-allowed'
                  : isHost && m.lockedOptionIndex === null && !m.resultRevealed
                    ? 'border-blue-500/50 bg-blue-950/70 text-amber-300 hover:border-amber-400 hover:bg-blue-900/70 cursor-pointer'
                    : 'border-blue-800/50 bg-blue-950/40 text-amber-300'
              }`}
            >
              <BarChart3 className="h-4 w-4 shrink-0" />
              <span>Ask the Audience</span>
            </button>
          </div>

          {/* Phone a Friend Active Timer */}
          {m.phoneFriendEndsAt && m.phoneFriendEndsAt > Date.now() && (
            <div className="rounded-xl border border-amber-400/50 bg-amber-400/10 p-4 flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-3">
                <PhoneCall className="h-5 w-5 text-amber-300 animate-pulse" />
                <div>
                  <p className="font-display text-sm font-bold text-amber-200">
                    Phone a Friend Active
                  </p>
                  <p className="text-xs text-slate-300">
                    Ask a live friend or audience helper before the lifeline timer expires!
                  </p>
                </div>
              </div>
              <CountdownBadge timerEndsAt={m.phoneFriendEndsAt} playTicks label="Call Clock" />
            </div>
          )}

          {/* Ask the Audience Live Poll Panel */}
          {m.audiencePoll && (
            <div className="rounded-xl border border-blue-500/40 bg-slate-900/95 p-4 sm:p-5 space-y-4 shadow-lg">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div className="flex items-center gap-2.5">
                  <BarChart3 className="h-5 w-5 text-amber-400" />
                  <div>
                    <h3 className="font-display text-sm font-bold text-white">
                      Ask the Audience {m.audiencePoll.open ? '— Voting Open!' : '— Final Results'}
                    </h3>
                    <p className="text-xs text-slate-400 font-mono-num">
                      {totalAudienceVotes} {totalAudienceVotes === 1 ? 'vote' : 'votes'} cast
                      {m.audiencePoll.open ? ' from connected player phones' : ''}
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-2.5">
                  <CountdownBadge timerEndsAt={m.audiencePoll.endsAt} playTicks label="Poll" />
                  {isHost && m.audiencePoll.open && onCloseAudiencePoll && (
                    <button
                      type="button"
                      onClick={onCloseAudiencePoll}
                      className="rounded-lg border border-slate-700 bg-slate-950 px-3 py-1.5 text-xs font-semibold text-slate-200 hover:bg-slate-800"
                    >
                      Close Poll
                    </button>
                  )}
                </div>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                {OPTION_LETTERS.map((letter, idx) => {
                  const votes = m.audiencePoll?.votes[idx] || 0;
                  const pct =
                    totalAudienceVotes > 0 ? Math.round((votes / totalAudienceVotes) * 100) : 0;
                  const eliminated = q?.eliminatedIndices.includes(idx);
                  return (
                    <div
                      key={letter}
                      className={`rounded-lg border border-slate-800 bg-slate-950 p-3 space-y-2 ${
                        eliminated ? 'opacity-35' : ''
                      }`}
                    >
                      <div className="flex items-center justify-between text-xs font-bold">
                        <span className="font-mono-num text-amber-300">{letter}</span>
                        <span className="font-mono-num text-white">{pct}%</span>
                      </div>
                      <div className="h-2 w-full overflow-hidden rounded-full bg-slate-800">
                        <div
                          className="h-full bg-amber-400 transition-all duration-300"
                          style={{ width: `${pct}%` }}
                        />
                      </div>
                      <p className="text-[11px] font-mono-num text-slate-500">
                        {votes} {votes === 1 ? 'vote' : 'votes'}
                      </p>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {/* Question & 2x2 Options Stage */}
          {q ? (
            <div
              className={
                isProjector ? 'flex-1 min-h-0 flex flex-col justify-center gap-3' : 'space-y-4'
              }
            >
              <div
                className={`rounded-2xl border-2 border-indigo-400/70 bg-gradient-to-b from-[#0E1A5C] via-[#060B32] to-[#04061E] text-center shadow-[0_0_40px_rgba(99,102,241,0.2)] ${
                  isProjector ? 'p-4 sm:p-5' : 'p-6 sm:p-8'
                }`}
              >
                <p className="text-xs font-bold uppercase tracking-widest text-amber-400 mb-2">
                  Question {m.currentQuestionIndex + 1} · {formatPeso(playingForAmount)}
                </p>
                <h2
                  className={`font-display font-bold text-white leading-snug ${
                    isProjector ? 'text-xl sm:text-2xl' : 'text-xl sm:text-3xl'
                  }`}
                >
                  {q.question}
                </h2>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {q.options.map((optText, idx) => {
                  const eliminated = q.eliminatedIndices.includes(idx);
                  const isLocked = m.lockedOptionIndex === idx;
                  const isCorrect = m.resultRevealed && q.correctIndex === idx;
                  const isWrongLocked =
                    m.resultRevealed && isLocked && q.correctIndex !== null && q.correctIndex !== idx;

                  let tileClasses =
                    'border-indigo-400/60 bg-gradient-to-r from-[#0A1344] via-[#0E1A5C] to-[#0A1344] text-slate-100 hover:border-amber-400 hover:brightness-110';

                  if (eliminated) {
                    tileClasses = 'border-indigo-950/70 bg-[#050826]/60 text-indigo-800 opacity-40';
                  } else if (isCorrect) {
                    tileClasses =
                      'border-emerald-400 bg-emerald-500/25 text-white ring-2 ring-emerald-400/60';
                  } else if (isWrongLocked) {
                    tileClasses =
                      'border-rose-500 bg-rose-500/25 text-rose-100 ring-2 ring-rose-500/40';
                  } else if (isLocked) {
                    tileClasses =
                      'border-amber-400 bg-amber-500/25 text-amber-100 ring-2 ring-amber-400/60';
                  }

                  const canHostClick = isHost && !eliminated && !m.resultRevealed;

                  return (
                    <button
                      key={idx}
                      type="button"
                      disabled={!canHostClick}
                      onClick={() => canHostClick && onLockAnswer?.(idx)}
                      className={`group rounded-xl border-2 px-4 text-left transition-all flex items-center justify-between gap-3 ${
                        isProjector ? 'py-2.5 sm:py-3' : 'px-5 py-4'
                      } ${tileClasses} ${
                        canHostClick ? 'cursor-pointer active:scale-[0.99]' : 'cursor-default'
                      }`}
                    >
                      <div className="flex items-center gap-3 min-w-0">
                        <span className="font-mono-num text-base font-extrabold text-amber-400 shrink-0">
                          {OPTION_LETTERS[idx]}:
                        </span>
                        <span className="text-sm sm:text-base font-semibold leading-snug break-words">
                          {eliminated ? '— Eliminated (50:50) —' : optText}
                        </span>
                      </div>

                      {isLocked && !m.resultRevealed && (
                        <span className="shrink-0 inline-flex items-center gap-1 rounded bg-amber-400 px-2 py-0.5 font-mono-num text-[11px] font-black text-slate-950">
                          <Lock className="h-3 w-3" />
                          FINAL
                        </span>
                      )}
                      {isCorrect && (
                        <CheckCircle2 className="h-5 w-5 shrink-0 text-emerald-300" />
                      )}
                      {isWrongLocked && <XCircle className="h-5 w-5 shrink-0 text-rose-300" />}
                    </button>
                  );
                })}
              </div>

              {/* Outcome & Explanation Reveal Card */}
              {m.resultRevealed && (
                <div
                  className={`rounded-xl border-2 p-5 space-y-2 ${
                    m.outcome === 'millionaire'
                      ? 'border-amber-400 bg-gradient-to-r from-amber-500/20 via-emerald-500/15 to-amber-500/20'
                      : m.outcome === 'correct'
                        ? 'border-emerald-500/60 bg-emerald-500/15'
                        : m.outcome === 'walked_away'
                          ? 'border-amber-400/50 bg-amber-400/10'
                          : 'border-rose-500/60 bg-rose-500/15'
                  }`}
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <p className="font-display text-lg sm:text-xl font-extrabold text-white flex items-center gap-2">
                      {m.outcome === 'millionaire' && (
                        <>
                          <Sparkles className="h-5 w-5 text-amber-300" />
                          MILLIONAIRE CHAMPION! Won {formatPeso(m.currentWinnings)}!
                        </>
                      )}
                      {m.outcome === 'correct' && (
                        <>
                          <CheckCircle2 className="h-5 w-5 text-emerald-300" />
                          Correct! Secured {formatPeso(m.currentWinnings)}!
                        </>
                      )}
                      {m.outcome === 'walked_away' && (
                        <>
                          <DoorOpen className="h-5 w-5 text-amber-300" />
                          Walked Away with {formatPeso(m.currentWinnings)}!
                        </>
                      )}
                      {m.outcome === 'wrong' && (
                        <>
                          <XCircle className="h-5 w-5 text-rose-300" />
                          Incorrect Answer — Finishes with Safe Haven {formatPeso(m.currentWinnings)}
                        </>
                      )}
                    </p>
                  </div>
                  {q.explanation && (
                    <p className="text-sm text-slate-200 leading-relaxed">{q.explanation}</p>
                  )}
                </div>
              )}
            </div>
          ) : (
            <div className="rounded-xl border border-slate-800 bg-slate-900 p-8 text-center text-slate-400">
              No questions configured for this Millionaire set.
            </div>
          )}

          {/* Host Private Command Deck */}
          {isHost && (
            <div className="rounded-xl border border-slate-800 bg-slate-900 p-5 space-y-5">
              <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-800 pb-4">
                <div>
                  <h3 className="font-display text-base font-bold text-white">
                    Host Controls &amp; Private Key
                  </h3>
                  <p className="text-xs text-slate-400">
                    Click an option above to lock &ldquo;Final Answer&rdquo;, or let the Hot Seat player tap on their phone.
                  </p>
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  {onEndRound && (
                    <button
                      type="button"
                      disabled={m.resultRevealed}
                      onClick={onEndRound}
                      className="flex items-center gap-1.5 rounded-lg border border-amber-400/50 bg-amber-400/10 px-3.5 py-2 text-xs font-bold text-amber-300 hover:bg-amber-400/20 disabled:opacity-40 transition-colors"
                    >
                      <DoorOpen className="h-4 w-4" />
                      End Round
                    </button>
                  )}
                  {onEndGame && (
                    <button
                      type="button"
                      onClick={onEndGame}
                      className="flex items-center gap-1.5 rounded-lg border border-slate-700 bg-slate-950 px-3.5 py-2 text-xs font-bold text-slate-200 hover:bg-slate-800 transition-colors"
                    >
                      <Trophy className="h-4 w-4 text-amber-400" />
                      End Game
                    </button>
                  )}
                </div>
              </div>

              {/* Hot Seat Selector + Fastest Finger Race */}
              <div className="grid grid-cols-1 md:grid-cols-12 gap-3 items-end">
                <div className="md:col-span-7">
                  <label className="block text-xs font-medium text-slate-400 mb-1.5">
                    Hot Seat Contestant
                  </label>
                  <div className="flex items-center gap-2">
                    <select
                      value={m.hotSeatPlayerId || ''}
                      onChange={(e) => {
                        setSelectedNextPlayerId(e.target.value);
                        onSelectHotSeat?.(e.target.value);
                      }}
                      className="flex-1 rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-sm text-white"
                    >
                      <option value="">— No Hot Seat Player Selected —</option>
                      {session.players.map((p) => (
                        <option key={p.id} value={p.id}>
                          {p.name} (Best: {formatPeso(p.score)})
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                <div className="md:col-span-5">
                  <button
                    type="button"
                    disabled={session.players.length === 0 || m.fastestFingerOpen}
                    onClick={() => onOpenFastestFinger?.()}
                    className="w-full flex items-center justify-center gap-2 rounded-lg border border-emerald-500/50 bg-emerald-500/15 px-4 py-2 text-xs font-bold text-emerald-300 hover:bg-emerald-500/25 disabled:opacity-50 transition-colors"
                  >
                    <Zap className="h-4 w-4" />
                    {m.fastestFingerOpen
                      ? 'Fastest Finger Buzzer Open...'
                      : 'Run Fastest Finger Race'}
                  </button>
                </div>
              </div>

              {/* Host-only Answer Key Preview */}
              {q && q.correctIndex !== null && (
                <div className="rounded-lg border border-amber-400/30 bg-slate-950 p-3.5 space-y-1">
                  <p className="text-[11px] font-bold uppercase tracking-wider text-amber-400">
                    Host Private Answer Key (Hidden on Projector)
                  </p>
                  <p className="text-sm font-bold text-emerald-300">
                    {OPTION_LETTERS[q.correctIndex]}: {q.options[q.correctIndex]}
                  </p>
                  {q.explanation && <p className="text-xs text-slate-400">{q.explanation}</p>}
                </div>
              )}

              {/* Flow Action Buttons */}
              <div className="flex flex-wrap items-center gap-3">
                {!m.resultRevealed && (
                  <>
                    <button
                      type="button"
                      disabled={m.lockedOptionIndex === null}
                      onClick={() => onRevealResult?.()}
                      className="flex items-center gap-2 rounded-lg bg-emerald-500 px-5 py-2.5 text-sm font-bold text-slate-950 hover:bg-emerald-400 disabled:opacity-40 transition-colors"
                    >
                      <Eye className="h-4 w-4" />
                      Reveal Final Answer Result
                    </button>

                    <button
                      type="button"
                      disabled={m.lockedOptionIndex !== null}
                      onClick={() => onWalkAway?.()}
                      className="flex items-center gap-2 rounded-lg border border-amber-400/50 bg-amber-400/10 px-4 py-2.5 text-sm font-semibold text-amber-300 hover:bg-amber-400/20 disabled:opacity-40 transition-colors"
                    >
                      <DoorOpen className="h-4 w-4" />
                      Walk Away ({formatPeso(m.currentWinnings)})
                    </button>
                  </>
                )}

                {m.resultRevealed && m.outcome === 'correct' && (
                  <button
                    type="button"
                    onClick={() => onNextQuestion?.()}
                    className="flex items-center gap-2 rounded-lg bg-amber-400 px-5 py-2.5 text-sm font-bold text-slate-950 hover:bg-amber-300 transition-colors"
                  >
                    <ArrowRight className="h-4 w-4" />
                    {isFinalQuestion
                      ? 'Finish & Show Podium'
                      : `Advance to Question ${m.currentQuestionIndex + 2} (${formatPeso(
                          m.ladder[m.currentQuestionIndex + 1] || 0
                        )})`}
                  </button>
                )}

                {isRunEnded && (
                  <div className="w-full flex flex-wrap items-center justify-between gap-3 rounded-lg border border-slate-800 bg-slate-950 p-3.5">
                    <div className="flex items-center gap-2 flex-1 min-w-[200px]">
                      <UserCheck className="h-4 w-4 text-amber-400 shrink-0" />
                      <select
                        value={selectedNextPlayerId}
                        onChange={(e) => setSelectedNextPlayerId(e.target.value)}
                        className="flex-1 rounded-lg border border-slate-700 bg-slate-900 px-3 py-1.5 text-xs text-white"
                      >
                        <option value="">Select next contestant...</option>
                        {session.players.map((p) => (
                          <option key={p.id} value={p.id}>
                            {p.name} ({formatPeso(p.score)})
                          </option>
                        ))}
                      </select>
                    </div>
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => onNewContestant?.(selectedNextPlayerId)}
                        className="flex items-center gap-1.5 rounded-lg bg-blue-600 px-4 py-2 text-xs font-bold text-white hover:bg-blue-500 transition-colors"
                      >
                        <RefreshCw className="h-3.5 w-3.5" />
                        Reset Ladder for New Run
                      </button>
                      {onEndGame && (
                        <button
                          type="button"
                          onClick={onEndGame}
                          className="flex items-center gap-1.5 rounded-lg bg-amber-400 px-4 py-2 text-xs font-bold text-slate-950 hover:bg-amber-300 transition-colors"
                        >
                          <Flag className="h-3.5 w-3.5" />
                          Finish &amp; Podium
                        </button>
                      )}
                    </div>
                  </div>
                )}
              </div>
            </div>
          )}
        </div>

        {/* Right Money Ladder Sidebar */}
        <div
          className={`lg:col-span-4 ${
            isProjector ? 'flex flex-col justify-between gap-2.5 min-h-0' : 'space-y-4'
          }`}
        >
          <div
            className={`rounded-xl border-2 border-indigo-500/60 bg-[#060B32]/95 shadow-xl ${
              isProjector ? 'flex-1 min-h-0 flex flex-col p-3 overflow-hidden' : 'p-4'
            }`}
          >
            <div
              className={`flex items-center justify-between border-b border-indigo-800/70 shrink-0 ${
                isProjector ? 'pb-2 mb-2' : 'pb-3 mb-3'
              }`}
            >
              <h3 className="font-display text-sm font-bold text-white flex items-center gap-2">
                <Award className="h-4 w-4 text-amber-400" />
                Prize Ladder (₱)
              </h3>
              <span className="text-[11px] font-medium text-slate-400">Safe Havens at Q5 &amp; Q10</span>
            </div>

            <div
              className={
                isProjector
                  ? 'flex-1 min-h-0 flex flex-col justify-between gap-0.5'
                  : 'space-y-1'
              }
            >
              {[...m.ladder]
                .map((amount, idx) => ({ amount, idx }))
                .reverse()
                .map(({ amount, idx }) => {
                  const isCurrent = idx === m.currentQuestionIndex;
                  const isPassed =
                    idx < m.currentQuestionIndex ||
                    (idx === m.currentQuestionIndex &&
                      (m.outcome === 'correct' || m.outcome === 'millionaire'));
                  const isSafeHaven = m.safeHavenIndices.includes(idx);
                  const isTop = idx === m.ladder.length - 1;

                  let rowClass = 'text-amber-300/80 border-transparent';
                  if (isCurrent) {
                    rowClass =
                      'border-amber-400 bg-amber-400 text-slate-950 font-extrabold shadow-md';
                  } else if (isPassed) {
                    rowClass = 'border-emerald-500/30 bg-emerald-500/10 text-emerald-300';
                  } else if (isSafeHaven || isTop) {
                    rowClass = 'border-slate-700/80 bg-slate-950/80 text-white font-bold';
                  }

                  return (
                    <div
                      key={idx}
                      className={`flex items-center justify-between rounded-lg border transition-colors ${
                        isProjector ? 'px-2.5 py-0.5 text-[11px]' : 'px-3 py-1.5 text-xs'
                      } ${rowClass}`}
                    >
                      <div className="flex items-center gap-2">
                        <span className="font-mono-num w-5 text-right opacity-80">
                          {idx + 1}
                        </span>
                        {isSafeHaven && (
                          <ShieldCheck
                            className={`h-3.5 w-3.5 ${
                              isCurrent ? 'text-slate-950' : 'text-amber-400'
                            }`}
                          />
                        )}
                        {isTop && (
                          <Crown
                            className={`h-3.5 w-3.5 ${
                              isCurrent ? 'text-slate-950' : 'text-amber-300'
                            }`}
                          />
                        )}
                      </div>
                      <span
                        className={`font-mono-num tracking-tight ${
                          isProjector ? 'text-xs' : 'text-sm'
                        }`}
                      >
                        {formatPeso(amount)}
                      </span>
                    </div>
                  );
                })}
            </div>
          </div>

          {m.completedRuns.length > 0 && !isProjector && (
            <div className="rounded-xl border border-slate-800 bg-slate-900 p-4 space-y-2.5">
              <h4 className="font-display text-xs font-bold uppercase tracking-wider text-slate-400">
                Completed Hot Seat Runs
              </h4>
              <div className="space-y-1.5">
                {m.completedRuns.map((run, i) => (
                  <div
                    key={`${run.playerId}_${i}`}
                    className="flex items-center justify-between rounded-lg bg-slate-950 px-3 py-2 text-xs"
                  >
                    <div className="min-w-0">
                      <p className="font-semibold text-white truncate">{run.playerName}</p>
                      <p className="text-[11px] text-slate-400">
                        Q{run.reachedQuestion} ·{' '}
                        {run.outcome === 'millionaire'
                          ? 'Champion'
                          : run.outcome === 'walked_away'
                            ? 'Walked Away'
                            : 'Safe Haven'}
                      </p>
                    </div>
                    <span className="font-mono-num font-bold text-amber-300 shrink-0">
                      {formatPeso(run.winnings)}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
