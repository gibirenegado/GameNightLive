import React, { useEffect, useState } from 'react';
import {
  ArrowRight,
  Award,
  Check,
  Eye,
  EyeOff,
  Lock,
  Pause,
  Play,
  RefreshCw,
  RotateCcw,
  Sparkles,
  Trophy,
  UserCheck,
  Users,
  X,
} from 'lucide-react';
import type { LiveSessionState } from '../types';
import { formatPoints } from '../utils/format';
import { CountdownBadge } from './CountdownBadge';

interface FamilyFeudArenaProps {
  session: LiveSessionState;
  isHost: boolean;
  isProjector?: boolean;
  onSetFaceOffParticipant?: (team: 'A' | 'B', playerId: string) => void;
  onResetFaceOffBuzzer?: () => void;
  onReadyPlayOrPass?: () => void;
  onSetDecision?: (team: 'A' | 'B', decision: 'play' | 'pass') => void;
  onRevealTile?: (tileId: string) => void;
  onAddStrike?: () => void;
  onResolveSteal?: (success: boolean) => void;
  onAwardPot?: (team: 'A' | 'B') => void;
  onNextRound?: () => void;
  onEndRound?: () => void;
  onAdjustTeamScore?: (team: 'A' | 'B', delta: number) => void;
  onFastMoneyLockFinalists?: (payload: {
    player1Id?: string;
    player2Id?: string;
    player1Name?: string;
    player2Name?: string;
  }) => void;
  onFastMoneyRevealNext?: () => void;
  onFastMoneySetup?: (patch: {
    activePlayerSlot?: 1 | 2;
    player1Name?: string;
    player2Name?: string;
    hidePlayer1FromProjector?: boolean;
  }) => void;
  onFastMoneyTimer?: (action: 'start' | 'pause' | 'reset') => void;
  onFastMoneyEntry?: (patch: {
    promptIndex: number;
    slot: 1 | 2;
    answer?: string;
    points?: number;
    revealed?: boolean;
  }) => void;
  onFastMoneyFinish?: () => void;
  onEndGame?: () => void;
}

export const FamilyFeudArena: React.FC<FamilyFeudArenaProps> = ({
  session,
  isHost,
  isProjector = false,
  onSetFaceOffParticipant,
  onResetFaceOffBuzzer,
  onReadyPlayOrPass,
  onSetDecision,
  onRevealTile,
  onAddStrike,
  onResolveSteal,
  onAwardPot,
  onNextRound,
  onEndRound,
  onAdjustTeamScore,
  onFastMoneyLockFinalists,
  onFastMoneyRevealNext,
  onFastMoneySetup,
  onFastMoneyTimer,
  onFastMoneyEntry,
  onFastMoneyFinish,
  onEndGame,
}) => {
  const ff = session.familyFeud;
  const [showStrikeOverlay, setShowStrikeOverlay] = useState(false);
  const [selectedFmP1, setSelectedFmP1] = useState<string>('');
  const [selectedFmP2, setSelectedFmP2] = useState<string>('');

  useEffect(() => {
    if (!ff || ff.strikeFlashNonce === 0) return;
    setShowStrikeOverlay(true);
    const id = window.setTimeout(() => setShowStrikeOverlay(false), 1600);
    return () => window.clearTimeout(id);
  }, [ff?.strikeFlashNonce]);

  const qualifyingTeam = ff?.fastMoney?.qualifyingTeam || 'A';
  const qualifyingPlayers = session.players.filter(
    (p) => (p.team || 'A') === qualifyingTeam
  );

  // Pre-seed selected finalists when entering voting phase
  useEffect(() => {
    if (ff?.fastMoney?.phase !== 'voting') return;
    if (qualifyingPlayers.length > 0 && !selectedFmP1) {
      setSelectedFmP1(qualifyingPlayers[0].id);
    }
    if (qualifyingPlayers.length > 1 && !selectedFmP2) {
      setSelectedFmP2(qualifyingPlayers[1].id);
    } else if (qualifyingPlayers.length === 1 && !selectedFmP2) {
      setSelectedFmP2(qualifyingPlayers[0].id);
    }
  }, [ff?.fastMoney?.phase, qualifyingPlayers.length, selectedFmP1, selectedFmP2]);

  if (!ff) return null;

  const teamAPlayers = session.players.filter((p) => (p.team || 'A') === 'A');
  const teamBPlayers = session.players.filter((p) => p.team === 'B');
  const participantA = session.players.find((p) => p.id === ff.faceOffParticipants?.A);
  const participantB = session.players.find((p) => p.id === ff.faceOffParticipants?.B);

  // Fast Money Bonus Round View
  if (session.phase === 'feud_fast_money' && ff.fastMoney) {
    const fm = ff.fastMoney;
    const target = ff.settings.fastMoneyTargetScore;
    const progressPct = Math.min(100, Math.round((fm.totalScore / target) * 100));
    const qualTeamName =
      fm.qualifyingTeam === 'A' ? session.teamNames.A : session.teamNames.B;

    // Vote tally helper for voting stage
    const voteCounts = new Map<string, number>();
    for (const p of qualifyingPlayers) voteCounts.set(p.id, 0);
    for (const cid of Object.values(fm.candidateVotes || {})) {
      if (voteCounts.has(cid)) voteCounts.set(cid, (voteCounts.get(cid) || 0) + 1);
    }
    const rankedCandidates = [...qualifyingPlayers].sort(
      (a, b) => (voteCounts.get(b.id) || 0) - (voteCounts.get(a.id) || 0)
    );

    const isPlayingBlind = fm.phase === 'p1_playing' || fm.phase === 'p2_playing';

    return (
      <div
        className={
          isProjector
            ? 'mx-auto w-full max-w-6xl h-full flex flex-col min-h-0'
            : 'mx-auto max-w-6xl space-y-6'
        }
      >
        <div
          className={`rounded-2xl border-2 border-orange-500/80 bg-gradient-to-b from-[#0C1E4A] via-[#091536] to-[#050B20] shadow-[0_0_50px_rgba(249,115,22,0.18)] ${
            isProjector
              ? 'flex-1 min-h-0 flex flex-col justify-between p-4 gap-2.5 overflow-hidden'
              : 'p-6 sm:p-8 space-y-6'
          }`}
        >
          {/* Fast Money Header */}
          <div
            className={`flex flex-wrap items-center justify-between gap-3 border-b border-orange-500/30 shrink-0 ${
              isProjector ? 'pb-2.5' : 'pb-4'
            }`}
          >
            <div>
              <p className="text-xs font-bold tracking-wider text-amber-400 uppercase">
                FAST MONEY BONUS · {qualTeamName} · TARGET {formatPoints(target)} (+
                {formatPoints(ff.settings.fastMoneyBonusAmount)} BONUS)
              </p>
              <h2
                className={`font-display font-black text-white ${
                  isProjector ? 'text-2xl' : 'text-3xl'
                }`}
              >
                Fast Money Showdown
              </h2>
            </div>

            <div className="flex items-center gap-3">
              {isPlayingBlind && (
                <CountdownBadge timerEndsAt={fm.timerEndsAt} playTicks label="Clock" />
              )}
              {!isPlayingBlind && fm.phase !== 'voting' && (
                <div
                  className={`rounded-xl border-2 border-amber-400/70 bg-[#071230] text-center ${
                    isProjector ? 'px-4 py-1.5' : 'px-5 py-2'
                  }`}
                >
                  <p className="text-[11px] font-bold text-orange-300">COMBINED TOTAL</p>
                  <p
                    className={`font-mono-num font-black text-amber-300 ${
                      isProjector ? 'text-xl' : 'text-2xl'
                    }`}
                  >
                    {formatPoints(fm.totalScore)}
                  </p>
                </div>
              )}
            </div>
          </div>

          {/* Stage 1: Finalist Voting by Qualifying Team */}
          {fm.phase === 'voting' && (
            <div className="flex-1 flex flex-col justify-center space-y-5">
              <div className="rounded-xl border-2 border-amber-400/50 bg-[#0A1940] p-5 text-center space-y-2">
                <p className="text-xs font-bold uppercase tracking-widest text-orange-300">
                  HIGHEST SCORING FAMILY ADVANCES
                </p>
                <h3 className="font-display text-2xl sm:text-3xl font-black text-white">
                  {qualTeamName} Advances to Fast Money!
                </h3>
                <p className="text-sm text-blue-100/80">
                  Players on {qualTeamName} are voting on their phones to select 2 Finalists.
                </p>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
                {rankedCandidates.map((cand) => {
                  const votes = voteCounts.get(cand.id) || 0;
                  return (
                    <div
                      key={cand.id}
                      className="rounded-xl border border-orange-500/40 bg-[#071230] px-4 py-3 flex items-center justify-between"
                    >
                      <div className="flex items-center gap-2.5 min-w-0">
                        <Users className="h-4 w-4 text-amber-400 shrink-0" />
                        <span className="font-semibold text-white truncate">{cand.name}</span>
                      </div>
                      <span className="rounded-md bg-amber-400/20 border border-amber-400/40 px-2.5 py-0.5 font-mono-num text-xs font-bold text-amber-300">
                        {votes} {votes === 1 ? 'vote' : 'votes'}
                      </span>
                    </div>
                  );
                })}
                {rankedCandidates.length === 0 && (
                  <div className="col-span-full rounded-xl border border-blue-800 bg-[#071230] p-4 text-center text-sm text-blue-200">
                    No phone players assigned to {qualTeamName} — Host can lock in Finalist 1 &amp; Finalist 2 below.
                  </div>
                )}
              </div>

              {isHost && onFastMoneyLockFinalists && (
                <div className="rounded-xl border border-amber-400/40 bg-[#071230] p-4 space-y-4">
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div className="space-y-1.5">
                      <label className="text-xs font-bold text-amber-300 uppercase">
                        Finalist 1 ({ff.settings.fastMoneyTimer1Sec}s)
                      </label>
                      {qualifyingPlayers.length > 0 ? (
                        <select
                          value={selectedFmP1}
                          onChange={(e) => setSelectedFmP1(e.target.value)}
                          className="w-full rounded-lg border border-blue-700 bg-[#0C1E4A] px-3 py-2 text-sm font-semibold text-white"
                        >
                          {qualifyingPlayers.map((p) => (
                            <option key={p.id} value={p.id}>
                              {p.name} ({voteCounts.get(p.id) || 0} votes)
                            </option>
                          ))}
                        </select>
                      ) : (
                        <p className="text-xs text-blue-200">Default: Finalist 1</p>
                      )}
                    </div>

                    <div className="space-y-1.5">
                      <label className="text-xs font-bold text-emerald-300 uppercase">
                        Finalist 2 ({ff.settings.fastMoneyTimer2Sec}s)
                      </label>
                      {qualifyingPlayers.length > 0 ? (
                        <select
                          value={selectedFmP2}
                          onChange={(e) => setSelectedFmP2(e.target.value)}
                          className="w-full rounded-lg border border-blue-700 bg-[#0C1E4A] px-3 py-2 text-sm font-semibold text-white"
                        >
                          {qualifyingPlayers.map((p) => (
                            <option key={p.id} value={p.id}>
                              {p.name} ({voteCounts.get(p.id) || 0} votes)
                            </option>
                          ))}
                        </select>
                      ) : (
                        <p className="text-xs text-blue-200">Default: Finalist 2</p>
                      )}
                    </div>
                  </div>

                  <div className="flex flex-wrap justify-end gap-2.5">
                    <button
                      type="button"
                      onClick={() => {
                        const p1 = qualifyingPlayers.find((p) => p.id === selectedFmP1);
                        const p2 = qualifyingPlayers.find((p) => p.id === selectedFmP2);
                        onFastMoneyLockFinalists({
                          player1Id: p1?.id || rankedCandidates[0]?.id,
                          player2Id: p2?.id || rankedCandidates[1]?.id || rankedCandidates[0]?.id,
                          player1Name: p1?.name || rankedCandidates[0]?.name || 'Finalist 1',
                          player2Name: p2?.name || rankedCandidates[1]?.name || 'Finalist 2',
                        });
                      }}
                      className="flex items-center gap-2 rounded-lg bg-gradient-to-r from-amber-400 to-orange-500 px-5 py-2.5 text-sm font-black text-slate-950 hover:brightness-110 cursor-pointer"
                    >
                      <Lock className="h-4 w-4" />
                      Lock 2 Finalists &amp; Start Finalist 1
                    </button>
                  </div>
                </div>
              )}
            </div>
          )}

          {/* Stage 2: Blind Sequential Play (Answers & Scores Completely Hidden) */}
          {isPlayingBlind && (
            <div className="flex-1 flex flex-col justify-center space-y-5">
              <div className="rounded-2xl border-2 border-amber-400/60 bg-[#0A1940] p-6 sm:p-8 text-center space-y-4">
                <div className="inline-flex items-center gap-2 rounded-full border border-orange-400/40 bg-orange-500/15 px-4 py-1 text-xs font-bold uppercase tracking-widest text-amber-300">
                  <Sparkles className="h-3.5 w-3.5" />
                  {fm.phase === 'p1_playing'
                    ? `FINALIST 1 OF 2 · ${fm.player1Name}`
                    : `FINALIST 2 OF 2 · ${fm.player2Name}`}
                </div>

                <h3 className="font-display text-2xl sm:text-4xl font-black text-white">
                  {fm.timerRunning
                    ? 'Answering Rapid-Fire Survey Prompts!'
                    : `Ready for ${fm.phase === 'p1_playing' ? fm.player1Name : fm.player2Name}`}
                </h3>

                <p className="text-sm text-blue-100/80 max-w-xl mx-auto">
                  Answers and point totals remain strictly hidden until both finalists finish all 5 survey prompts.
                </p>

                {/* Blind 5-Prompt Progress Pills */}
                <div className="flex flex-wrap items-center justify-center gap-2.5 pt-2">
                  {fm.entries.map((entry, idx) => {
                    const done = fm.completedPromptIndices.includes(idx);
                    const passed = fm.passedPromptIndices.includes(idx);
                    const isCurrent = fm.activePromptIndex === idx;
                    return (
                      <div
                        key={entry.promptId}
                        className={`rounded-xl border-2 px-4 py-2 font-mono-num text-xs font-black transition-all ${
                          done
                            ? 'border-emerald-400 bg-emerald-500/20 text-emerald-300'
                            : isCurrent
                              ? 'border-amber-400 bg-amber-400/20 text-amber-200 scale-105'
                              : passed
                                ? 'border-orange-400/60 bg-orange-500/15 text-orange-300'
                                : 'border-blue-800 bg-[#071230] text-blue-300/60'
                        }`}
                      >
                        Q{idx + 1}{' '}
                        {done ? '· LOCKED' : isCurrent ? '· ACTIVE' : passed ? '· PASSED' : ''}
                      </div>
                    );
                  })}
                </div>
              </div>

              {isHost && onFastMoneyTimer && onFastMoneySetup && (
                <div className="rounded-xl border border-blue-800 bg-[#071230] p-4 flex flex-wrap items-center justify-between gap-3">
                  <div className="flex flex-wrap items-center gap-2">
                    {!fm.timerRunning ? (
                      <button
                        type="button"
                        onClick={() => onFastMoneyTimer('start')}
                        className="flex items-center gap-1.5 rounded-lg bg-emerald-500 px-4 py-2 text-xs font-bold text-slate-950 hover:bg-emerald-400 cursor-pointer"
                      >
                        <Play className="h-3.5 w-3.5 fill-current" />
                        Start {fm.phase === 'p1_playing' ? fm.player1Name : fm.player2Name}&apos;s Clock
                      </button>
                    ) : (
                      <button
                        type="button"
                        onClick={() => onFastMoneyTimer('pause')}
                        className="flex items-center gap-1.5 rounded-lg bg-amber-400 px-4 py-2 text-xs font-bold text-slate-950 hover:bg-amber-300 cursor-pointer"
                      >
                        <Pause className="h-3.5 w-3.5 fill-current" />
                        Pause Clock
                      </button>
                    )}
                    <button
                      type="button"
                      onClick={() => onFastMoneyTimer('reset')}
                      className="flex items-center gap-1.5 rounded-lg border border-blue-700 px-3 py-2 text-xs font-semibold text-blue-100 hover:bg-blue-900/50 cursor-pointer"
                    >
                      <RotateCcw className="h-3.5 w-3.5" />
                      Reset Clock
                    </button>
                  </div>

                  {fm.phase === 'p1_playing' && (
                    <button
                      type="button"
                      onClick={() => onFastMoneySetup({ activePlayerSlot: 2 })}
                      className="rounded-lg border border-amber-400/60 bg-amber-400/15 px-3.5 py-2 text-xs font-bold text-amber-300 hover:bg-amber-400/25 cursor-pointer"
                    >
                      Skip to Finalist 2 →
                    </button>
                  )}
                </div>
              )}
            </div>
          )}

          {/* Stage 3: Sequential Host Reveal & 200-Pt Meter */}
          {(fm.phase === 'host_reveal' || fm.phase === 'complete') && (
            <>
              {/* 200-Pt Meter */}
              <div className={isProjector ? 'space-y-1 shrink-0' : 'space-y-1.5'}>
                <div className="h-3 w-full overflow-hidden rounded-full bg-[#050B20] border border-blue-800">
                  <div
                    className={`h-full transition-all duration-500 ${
                      fm.totalScore >= target
                        ? 'bg-gradient-to-r from-emerald-400 to-lime-400'
                        : 'bg-gradient-to-r from-orange-500 to-amber-400'
                    }`}
                    style={{ width: `${progressPct}%` }}
                  />
                </div>
                <div className="flex justify-between text-[11px] font-mono-num text-blue-200">
                  <span>0 pts</span>
                  <span>
                    {fm.totalScore >= target
                      ? `TARGET REACHED! (+${formatPoints(ff.settings.fastMoneyBonusAmount)})`
                      : `Target: ${formatPoints(target)}`}
                  </span>
                </div>
              </div>

              {/* Host Sequential Reveal Toolbar */}
              {isHost && (
                <div className="rounded-xl border border-blue-800 bg-[#071230] p-4 flex flex-wrap items-center justify-between gap-3">
                  <div className="flex flex-wrap items-center gap-2.5">
                    {onFastMoneyRevealNext && fm.revealCursor < fm.entries.length * 2 && (
                      <button
                        type="button"
                        onClick={onFastMoneyRevealNext}
                        className="flex items-center gap-2 rounded-lg bg-gradient-to-r from-amber-400 to-orange-500 px-5 py-2.5 text-sm font-black text-slate-950 hover:brightness-110 cursor-pointer"
                      >
                        <Eye className="h-4 w-4" />
                        Reveal Next Answer ({fm.revealCursor + 1}/{fm.entries.length * 2})
                      </button>
                    )}

                    {onFastMoneySetup && (
                      <button
                        type="button"
                        onClick={() =>
                          onFastMoneySetup({
                            hidePlayer1FromProjector: !fm.hidePlayer1FromProjector,
                          })
                        }
                        className="flex items-center gap-1.5 rounded-lg border border-blue-700 bg-[#0C1E4A] px-3 py-2 text-xs font-semibold text-blue-100 hover:bg-blue-900"
                      >
                        {fm.hidePlayer1FromProjector ? (
                          <EyeOff className="h-3.5 w-3.5 text-amber-400" />
                        ) : (
                          <Eye className="h-3.5 w-3.5 text-emerald-400" />
                        )}
                        {fm.hidePlayer1FromProjector
                          ? 'P1 Hidden on Projector'
                          : 'P1 Visible on Projector'}
                      </button>
                    )}
                  </div>

                  <span className="text-xs text-blue-200/80">
                    Click Reveal Next or adjust individual answers below before awarding the bonus.
                  </span>
                </div>
              )}

              {/* 5-Row 2-Column Fast Money Reveal Board */}
              <div className={isProjector ? 'flex-1 min-h-0 grid grid-rows-5 gap-2' : 'space-y-3'}>
                {fm.entries.map((entry, idx) => {
                  const topSuggestions = fm.topAnswersByPrompt?.[idx] || [];
                  return (
                    <div
                      key={entry.promptId}
                      className={`rounded-xl border border-blue-800/80 bg-[#0A1940] ${
                        isProjector
                          ? 'p-2.5 flex flex-col justify-center gap-1.5 min-h-0'
                          : 'p-4 space-y-3'
                      }`}
                    >
                      <p
                        className={`font-semibold text-amber-300 truncate ${
                          isProjector ? 'text-[11px]' : 'text-xs'
                        }`}
                      >
                        #{idx + 1} · {entry.prompt}
                      </p>

                      <div className="grid grid-cols-1 md:grid-cols-2 gap-2.5">
                        {/* Finalist 1 Slot */}
                        <div
                          className={`rounded-lg border-2 ${
                            entry.revealed1
                              ? 'border-amber-400 bg-[#071436]'
                              : 'border-blue-800 bg-[#050B20]'
                          } flex items-center justify-between gap-2 ${
                            isProjector ? 'px-3 py-1.5' : 'p-3'
                          }`}
                        >
                          {isHost && onFastMoneyEntry ? (
                            <>
                              <input
                                type="text"
                                value={entry.answer1}
                                onChange={(e) =>
                                  onFastMoneyEntry({
                                    promptIndex: idx,
                                    slot: 1,
                                    answer: e.target.value,
                                  })
                                }
                                placeholder={`${fm.player1Name} answer`}
                                className="flex-1 rounded border border-blue-700 bg-[#0C1E4A] px-2.5 py-1.5 text-sm text-white"
                              />
                              <input
                                type="number"
                                min={0}
                                max={100}
                                value={entry.points1}
                                onChange={(e) =>
                                  onFastMoneyEntry({
                                    promptIndex: idx,
                                    slot: 1,
                                    points: Number(e.target.value) || 0,
                                  })
                                }
                                className="w-16 rounded border border-blue-700 bg-[#0C1E4A] px-2 py-1.5 font-mono-num text-sm font-bold text-amber-300 text-right"
                              />
                              <button
                                type="button"
                                onClick={() =>
                                  onFastMoneyEntry({
                                    promptIndex: idx,
                                    slot: 1,
                                    revealed: !entry.revealed1,
                                  })
                                }
                                className={`rounded px-3 py-1.5 text-xs font-bold ${
                                  entry.revealed1
                                    ? 'bg-emerald-500 text-slate-950'
                                    : 'border border-blue-700 text-blue-100 hover:bg-blue-900'
                                }`}
                              >
                                {entry.revealed1 ? 'Shown' : 'Reveal'}
                              </button>
                            </>
                          ) : (
                            <>
                              <span className="text-base font-bold text-white uppercase tracking-wide">
                                {entry.revealed1 ? entry.answer1 || '—' : '••••••••••'}
                              </span>
                              <span className="font-mono-num text-lg font-extrabold text-amber-300">
                                {entry.revealed1 ? formatPoints(entry.points1) : '—'}
                              </span>
                            </>
                          )}
                        </div>

                        {/* Finalist 2 Slot */}
                        <div
                          className={`rounded-lg border-2 ${
                            entry.revealed2
                              ? 'border-amber-400 bg-[#071436]'
                              : 'border-blue-800 bg-[#050B20]'
                          } flex items-center justify-between gap-2 ${
                            isProjector ? 'px-3 py-1.5' : 'p-3'
                          }`}
                        >
                          {isHost && onFastMoneyEntry ? (
                            <>
                              <input
                                type="text"
                                value={entry.answer2}
                                onChange={(e) =>
                                  onFastMoneyEntry({
                                    promptIndex: idx,
                                    slot: 2,
                                    answer: e.target.value,
                                  })
                                }
                                placeholder={`${fm.player2Name} answer`}
                                className="flex-1 rounded border border-blue-700 bg-[#0C1E4A] px-2.5 py-1.5 text-sm text-white"
                              />
                              <input
                                type="number"
                                min={0}
                                max={100}
                                value={entry.points2}
                                onChange={(e) =>
                                  onFastMoneyEntry({
                                    promptIndex: idx,
                                    slot: 2,
                                    points: Number(e.target.value) || 0,
                                  })
                                }
                                className="w-16 rounded border border-blue-700 bg-[#0C1E4A] px-2 py-1.5 font-mono-num text-sm font-bold text-amber-300 text-right"
                              />
                              <button
                                type="button"
                                onClick={() =>
                                  onFastMoneyEntry({
                                    promptIndex: idx,
                                    slot: 2,
                                    revealed: !entry.revealed2,
                                  })
                                }
                                className={`rounded px-3 py-1.5 text-xs font-bold ${
                                  entry.revealed2
                                    ? 'bg-emerald-500 text-slate-950'
                                    : 'border border-blue-700 text-blue-100 hover:bg-blue-900'
                                }`}
                              >
                                {entry.revealed2 ? 'Shown' : 'Reveal'}
                              </button>
                            </>
                          ) : (
                            <>
                              <span className="text-base font-bold text-white uppercase tracking-wide">
                                {entry.revealed2 ? entry.answer2 || '—' : '••••••••••'}
                              </span>
                              <span className="font-mono-num text-lg font-extrabold text-amber-300">
                                {entry.revealed2 ? formatPoints(entry.points2) : '—'}
                              </span>
                            </>
                          )}
                        </div>
                      </div>

                      {isHost && topSuggestions.length > 0 && onFastMoneyEntry && (
                        <div className="flex flex-wrap items-center gap-1.5 pt-1">
                          <span className="text-[11px] text-blue-300/70 mr-1">Survey Table:</span>
                          {topSuggestions.map((s, si) => (
                            <button
                              key={si}
                              type="button"
                              onClick={() =>
                                onFastMoneyEntry({
                                  promptIndex: idx,
                                  slot: fm.activePlayerSlot,
                                  answer: s.text,
                                  points: s.points,
                                })
                              }
                              className="rounded border border-blue-800 bg-[#050B20] px-2 py-0.5 text-[11px] text-blue-100 hover:border-amber-400/50 hover:text-amber-300"
                            >
                              {s.text} ({s.points})
                            </button>
                          ))}
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            </>
          )}

          {isHost && (onFastMoneyFinish || onEndGame) && (
            <div className="flex flex-wrap items-center justify-end gap-2.5 pt-2 shrink-0">
              {onEndGame && (
                <button
                  type="button"
                  onClick={onEndGame}
                  className="flex items-center gap-1.5 rounded-lg border border-blue-700 px-4 py-3 text-xs font-semibold text-blue-100 hover:bg-blue-900/50"
                >
                  <Trophy className="h-4 w-4 text-amber-400" />
                  End Game
                </button>
              )}
              {onFastMoneyFinish && (fm.phase === 'host_reveal' || fm.phase === 'complete') && (
                <button
                  type="button"
                  onClick={onFastMoneyFinish}
                  className="flex items-center gap-2 rounded-lg bg-gradient-to-r from-amber-400 to-orange-500 px-6 py-3 text-sm font-black text-slate-950 hover:brightness-110 transition-all cursor-pointer"
                >
                  <Trophy className="h-4 w-4" />
                  End Round &amp; Show Final Podium
                </button>
              )}
            </div>
          )}
        </div>
      </div>
    );
  }

  // Standard Family Feud Round Board (Authentic Royal Navy + Orange-Gold Marquee + Crimson Strikes)
  const faceOffWinner = session.players.find((p) => p.id === ff.faceOffWinnerId);
  const firstAttempt = ff.faceOffAttempts?.[0];

  return (
    <div
      className={
        isProjector
          ? 'relative mx-auto w-full max-w-6xl h-full flex flex-col gap-3 min-h-0'
          : 'relative mx-auto max-w-6xl space-y-6'
      }
    >
      {/* Giant X Strike Overlay */}
      {showStrikeOverlay && (
        <div className="pointer-events-none fixed inset-0 z-40 flex items-center justify-center bg-rose-950/40 backdrop-blur-[2px]">
          <div className="flex items-center gap-6 animate-strike-pop">
            {Array.from({ length: Math.max(1, ff.strikes) }).map((_, i) => (
              <div
                key={i}
                className="flex h-36 w-36 sm:h-48 sm:w-48 items-center justify-center rounded-2xl border-8 border-red-500 bg-[#081436]/95 shadow-2xl"
              >
                <X className="h-28 w-28 sm:h-36 sm:w-36 stroke-[4] text-red-500" />
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Top Team Scores & Center Pot */}
      <div
        className={`grid grid-cols-1 md:grid-cols-3 items-stretch ${
          isProjector ? 'gap-3 shrink-0' : 'gap-4'
        }`}
      >
        {/* Team A Score */}
        <div
          className={`rounded-xl border-2 flex items-center justify-between transition-colors ${
            isProjector ? 'p-3' : 'p-4'
          } ${
            ff.controllingTeam === 'A'
              ? 'border-amber-400 bg-gradient-to-br from-[#142C6B] to-[#0C1E4A] shadow-[0_0_24px_rgba(250,204,21,0.22)]'
              : 'border-blue-800/80 bg-[#09173D]'
          }`}
        >
          <div>
            <p className="text-xs font-bold tracking-wider text-amber-300">
              TEAM A {ff.controllingTeam === 'A' ? '· IN CONTROL' : ''}
            </p>
            <h3 className="font-display text-xl font-black text-white">{session.teamNames.A}</h3>
          </div>
          <div className="text-right">
            <p className="font-mono-num text-3xl font-black text-amber-300">
              {formatPoints(session.teamScores.A)}
            </p>
            {isHost && onAdjustTeamScore && (
              <div className="mt-1 flex justify-end gap-1">
                <button
                  type="button"
                  onClick={() => onAdjustTeamScore('A', -10)}
                  className="rounded border border-blue-700 px-1.5 py-0.5 text-[11px] text-blue-200 hover:text-white"
                >
                  -10
                </button>
                <button
                  type="button"
                  onClick={() => onAdjustTeamScore('A', 10)}
                  className="rounded border border-blue-700 px-1.5 py-0.5 text-[11px] text-blue-200 hover:text-white"
                >
                  +10
                </button>
              </div>
            )}
          </div>
        </div>

        {/* Center Round Pot & Strikes */}
        <div
          className={`rounded-xl border-2 border-orange-500/80 bg-gradient-to-b from-[#132963] to-[#081538] text-center flex flex-col justify-center shadow-[0_0_30px_rgba(249,115,22,0.18)] ${
            isProjector ? 'p-2.5 space-y-1' : 'p-4 space-y-2'
          }`}
        >
          <p className="text-xs font-bold tracking-wider text-orange-300">
            ROUND {ff.currentRoundIndex + 1} OF {ff.totalRounds} · {ff.multiplier}X POINTS
          </p>
          <p
            className={`font-mono-num font-black text-white ${
              isProjector ? 'text-3xl' : 'text-4xl'
            }`}
          >
            {formatPoints(ff.potScore)}
          </p>
          <div className="flex items-center justify-center gap-2">
            {[0, 1, 2].map((idx) => (
              <span
                key={idx}
                className={`flex h-7 w-7 items-center justify-center rounded border-2 font-display text-sm font-black ${
                  idx < ff.strikes
                    ? 'border-red-400 bg-red-600 text-white shadow-md shadow-red-600/40'
                    : 'border-blue-800 bg-[#050C22] text-blue-700'
                }`}
              >
                X
              </span>
            ))}
          </div>
        </div>

        {/* Team B Score */}
        <div
          className={`rounded-xl border-2 flex items-center justify-between transition-colors ${
            isProjector ? 'p-3' : 'p-4'
          } ${
            ff.controllingTeam === 'B'
              ? 'border-amber-400 bg-gradient-to-br from-[#142C6B] to-[#0C1E4A] shadow-[0_0_24px_rgba(250,204,21,0.22)]'
              : 'border-blue-800/80 bg-[#09173D]'
          }`}
        >
          <div>
            <p className="text-xs font-bold tracking-wider text-orange-300">
              TEAM B {ff.controllingTeam === 'B' ? '· IN CONTROL' : ''}
            </p>
            <h3 className="font-display text-xl font-black text-white">{session.teamNames.B}</h3>
          </div>
          <div className="text-right">
            <p className="font-mono-num text-3xl font-black text-amber-300">
              {formatPoints(session.teamScores.B)}
            </p>
            {isHost && onAdjustTeamScore && (
              <div className="mt-1 flex justify-end gap-1">
                <button
                  type="button"
                  onClick={() => onAdjustTeamScore('B', -10)}
                  className="rounded border border-blue-700 px-1.5 py-0.5 text-[11px] text-blue-200 hover:text-white"
                >
                  -10
                </button>
                <button
                  type="button"
                  onClick={() => onAdjustTeamScore('B', 10)}
                  className="rounded border border-blue-700 px-1.5 py-0.5 text-[11px] text-blue-200 hover:text-white"
                >
                  +10
                </button>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Main Survey Prompt & 8-Tile Board */}
      <div
        className={`rounded-2xl border-2 border-orange-500/75 bg-gradient-to-b from-[#0E2258] via-[#091538] to-[#050B20] shadow-2xl ${
          isProjector
            ? 'flex-1 min-h-0 flex flex-col justify-between p-4 sm:p-5 gap-3 overflow-hidden'
            : 'p-6 sm:p-8 space-y-6'
        }`}
      >
        <div
          className={`flex flex-wrap items-center justify-between gap-4 border-b border-orange-500/30 shrink-0 ${
            isProjector ? 'pb-2.5' : 'pb-4'
          }`}
        >
          <div className="space-y-1 flex-1 min-w-[240px]">
            <p className="text-xs font-bold tracking-wider text-amber-400">
              {session.phase === 'feud_faceoff'
                ? ff.faceOffStage === 'second_chance'
                  ? 'FACE-OFF · OPPOSING TEAM SECOND CHANCE'
                  : 'FACE-OFF BUZZER ROUND'
                : session.phase === 'feud_play_or_pass'
                  ? 'FACE-OFF WON — PLAY OR PASS DECISION'
                  : session.phase === 'feud_steal'
                    ? 'OPPOSING TEAM STEAL OPPORTUNITY'
                    : session.phase === 'feud_round_end'
                      ? ff.roundWinnerTeam
                        ? `ROUND WON BY ${
                            ff.roundWinnerTeam === 'A' ? session.teamNames.A : session.teamNames.B
                          }`
                        : 'ROUND ENDED BY HOST'
                      : `CONTROLLING TEAM: ${
                          ff.controllingTeam === 'A' ? session.teamNames.A : session.teamNames.B
                        }`}
            </p>
            <h2
              className={`font-display font-black text-white ${
                isProjector ? 'text-xl sm:text-2xl' : 'text-xl sm:text-3xl'
              }`}
              style={{ textWrap: 'balance' }}
            >
              {ff.roundPrompt}
            </h2>
          </div>
          {/* No timers during standard Family Feud rounds */}
        </div>

        {/* Face-Off Initial Participant & Second-Chance Banner */}
        {session.phase === 'feud_faceoff' && (
          <div className="rounded-xl border-2 border-amber-400/50 bg-[#071230]/90 p-4 space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-4">
              {ff.faceOffStage === 'second_chance' && firstAttempt ? (
                <div>
                  <p className="text-xs font-bold uppercase tracking-wider text-orange-300">
                    NOT #1 — SECOND CHANCE TO BEAT {formatPoints(firstAttempt.points)}!
                  </p>
                  <p className="font-display text-xl font-black text-white">
                    {faceOffWinner?.name ||
                      (ff.faceOffActiveTeam === 'A' ? session.teamNames.A : session.teamNames.B)}{' '}
                    ({ff.faceOffActiveTeam === 'A' ? session.teamNames.A : session.teamNames.B}) steps up to beat{' '}
                    {firstAttempt.playerName} ({formatPoints(firstAttempt.points)})!
                  </p>
                </div>
              ) : faceOffWinner ? (
                <div>
                  <p className="text-xs font-bold uppercase tracking-wider text-amber-300">
                    FIRST TO BUZZ IN
                  </p>
                  <p className="font-display text-xl font-black text-white">
                    {faceOffWinner.name} (
                    {faceOffWinner.team === 'A' ? session.teamNames.A : session.teamNames.B})
                  </p>
                  <p className="text-xs text-blue-200/80">
                    Click their matching survey answer below (or Strike X if not on the board).
                  </p>
                </div>
              ) : (
                <div>
                  <p className="text-xs font-bold uppercase tracking-wider text-amber-300">
                    INITIAL FACE-OFF PARTICIPANTS
                  </p>
                  <p className="text-sm font-semibold text-white">
                    {participantA && participantB
                      ? `Buzzer ARMED exclusively for ${participantA.name} vs ${participantB.name}`
                      : '1 contestant per team taps "Step Up" on their phone (or Host selects below) to unlock their buzzer.'}
                  </p>
                </div>
              )}

              {isHost && (
                <div className="flex flex-wrap items-center gap-2">
                  {onResetFaceOffBuzzer && (
                    <button
                      type="button"
                      onClick={onResetFaceOffBuzzer}
                      className="flex items-center gap-1.5 rounded-lg border border-blue-700 bg-[#0C1E4A] px-3 py-2 text-xs font-semibold text-blue-100 hover:bg-blue-900"
                    >
                      <RefreshCw className="h-3.5 w-3.5" />
                      Reset Face-Off
                    </button>
                  )}
                  {onReadyPlayOrPass && (
                    <button
                      type="button"
                      onClick={onReadyPlayOrPass}
                      className="rounded-lg bg-amber-400 px-4 py-2 text-xs font-bold text-slate-950 hover:bg-amber-300"
                    >
                      Choose Play or Pass →
                    </button>
                  )}
                </div>
              )}
            </div>

            {/* Dual Initial Participant Slots */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
              <div
                className={`rounded-lg border px-3 py-2 flex items-center justify-between gap-2 ${
                  ff.faceOffActiveTeam === 'A'
                    ? 'border-amber-400 bg-amber-400/15'
                    : 'border-blue-800 bg-[#0C1E4A]/70'
                }`}
              >
                <div className="flex items-center gap-2 min-w-0">
                  <UserCheck className="h-4 w-4 text-amber-400 shrink-0" />
                  <span className="text-xs font-bold text-amber-300 shrink-0">
                    {session.teamNames.A}:
                  </span>
                  <span className="text-sm font-bold text-white truncate">
                    {participantA ? participantA.name : 'Waiting on phone...'}
                  </span>
                </div>
                {isHost && onSetFaceOffParticipant && teamAPlayers.length > 0 && (
                  <select
                    value={ff.faceOffParticipants?.A || ''}
                    onChange={(e) => onSetFaceOffParticipant('A', e.target.value)}
                    className="rounded border border-blue-700 bg-[#071230] px-2 py-1 text-xs text-white"
                  >
                    <option value="">Select A...</option>
                    {teamAPlayers.map((p) => (
                      <option key={p.id} value={p.id}>
                        {p.name}
                      </option>
                    ))}
                  </select>
                )}
              </div>

              <div
                className={`rounded-lg border px-3 py-2 flex items-center justify-between gap-2 ${
                  ff.faceOffActiveTeam === 'B'
                    ? 'border-amber-400 bg-amber-400/15'
                    : 'border-blue-800 bg-[#0C1E4A]/70'
                }`}
              >
                <div className="flex items-center gap-2 min-w-0">
                  <UserCheck className="h-4 w-4 text-orange-400 shrink-0" />
                  <span className="text-xs font-bold text-orange-300 shrink-0">
                    {session.teamNames.B}:
                  </span>
                  <span className="text-sm font-bold text-white truncate">
                    {participantB ? participantB.name : 'Waiting on phone...'}
                  </span>
                </div>
                {isHost && onSetFaceOffParticipant && teamBPlayers.length > 0 && (
                  <select
                    value={ff.faceOffParticipants?.B || ''}
                    onChange={(e) => onSetFaceOffParticipant('B', e.target.value)}
                    className="rounded border border-blue-700 bg-[#071230] px-2 py-1 text-xs text-white"
                  >
                    <option value="">Select B...</option>
                    {teamBPlayers.map((p) => (
                      <option key={p.id} value={p.id}>
                        {p.name}
                      </option>
                    ))}
                  </select>
                )}
              </div>
            </div>
          </div>
        )}

        {/* Play or Pass Choice Banner */}
        {session.phase === 'feud_play_or_pass' && (
          <div className="rounded-xl border-2 border-amber-400/60 bg-[#071230] p-4 flex flex-wrap items-center justify-between gap-4">
            <div>
              <p className="text-xs font-bold uppercase tracking-wider text-amber-300">
                {ff.faceOffWinnerTeam
                  ? `${
                      ff.faceOffWinnerTeam === 'A' ? session.teamNames.A : session.teamNames.B
                    } WON THE FACE-OFF!`
                  : 'PLAY OR PASS'}
              </p>
              <p className="text-sm font-semibold text-white">
                {ff.faceOffWinnerTeam
                  ? `${
                      ff.faceOffWinnerTeam === 'A' ? session.teamNames.A : session.teamNames.B
                    } can choose Play or Pass right on their phone (or Host can select below).`
                  : 'Which team won the Face-Off, and do they Play or Pass?'}
              </p>
            </div>
            {isHost && onSetDecision && (
              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={() => onSetDecision('A', 'play')}
                  className="rounded-lg bg-amber-400 px-3.5 py-2 text-xs font-bold text-slate-950 hover:bg-amber-300"
                >
                  {session.teamNames.A} PLAYS
                </button>
                <button
                  type="button"
                  onClick={() => onSetDecision('A', 'pass')}
                  className="rounded-lg border border-amber-400/50 px-3.5 py-2 text-xs font-semibold text-amber-300 hover:bg-amber-400/10"
                >
                  {session.teamNames.A} PASSES
                </button>
                <button
                  type="button"
                  onClick={() => onSetDecision('B', 'play')}
                  className="rounded-lg bg-orange-500 px-3.5 py-2 text-xs font-bold text-slate-950 hover:bg-orange-400"
                >
                  {session.teamNames.B} PLAYS
                </button>
                <button
                  type="button"
                  onClick={() => onSetDecision('B', 'pass')}
                  className="rounded-lg border border-orange-400/50 px-3.5 py-2 text-xs font-semibold text-orange-300 hover:bg-orange-500/10"
                >
                  {session.teamNames.B} PASSES
                </button>
              </div>
            )}
          </div>
        )}

        {/* Steal Opportunity Banner */}
        {session.phase === 'feud_steal' && (
          <div className="rounded-xl border-2 border-red-500 bg-red-600/15 p-4 flex flex-wrap items-center justify-between gap-4">
            <div>
              <p className="text-xs font-bold text-red-300">3 STRIKES — STEAL ROUND!</p>
              <p className="font-display text-xl font-black text-white">
                {ff.controllingTeam === 'A' ? session.teamNames.B : session.teamNames.A} can steal{' '}
                {formatPoints(ff.potScore)} with one unrevealed answer!
              </p>
            </div>

            {isHost && onResolveSteal && (
              <div className="flex flex-wrap items-center gap-2.5">
                <button
                  type="button"
                  onClick={() => onResolveSteal(true)}
                  className="flex items-center gap-1.5 rounded-lg bg-emerald-500 px-4 py-2 text-sm font-bold text-slate-950 hover:bg-emerald-400"
                >
                  <Check className="h-4 w-4" />
                  Steal Succeeded!
                </button>
                <button
                  type="button"
                  onClick={() => onResolveSteal(false)}
                  className="flex items-center gap-1.5 rounded-lg bg-red-600 px-4 py-2 text-sm font-bold text-white hover:bg-red-500"
                >
                  <X className="h-4 w-4" />
                  Steal Failed
                </button>
              </div>
            )}
          </div>
        )}

        {/* 8-Tile Survey Grid */}
        <div
          className={
            isProjector
              ? 'flex-1 min-h-0 grid grid-cols-1 md:grid-cols-2 grid-rows-4 gap-2.5'
              : 'grid grid-cols-1 md:grid-cols-2 gap-3.5'
          }
        >
          {ff.tiles.map((tile) => {
            const canClick = isHost && !tile.revealed && onRevealTile;
            return (
              <div
                key={tile.id}
                className={`feud-card-perspective ${isProjector ? 'h-full min-h-[52px]' : 'h-20'}`}
              >
                <button
                  type="button"
                  disabled={!canClick}
                  onClick={() => canClick && onRevealTile(tile.id)}
                  className={`feud-card-inner relative h-full w-full text-left ${
                    tile.revealed ? 'is-flipped' : ''
                  } ${canClick ? 'cursor-pointer' : 'cursor-default'}`}
                >
                  {/* Front (Hidden to Audience, Host sees private preview) */}
                  <div className="feud-card-face absolute inset-0 flex items-center justify-between rounded-xl border-2 border-blue-500/70 bg-gradient-to-b from-[#173680] to-[#0D2052] px-5 shadow-inner">
                    <span className="flex h-10 w-10 items-center justify-center rounded-full border-2 border-amber-400 bg-[#081333] font-mono-num text-lg font-black text-amber-300">
                      {tile.index}
                    </span>
                    {isHost && tile.text ? (
                      <div className="flex-1 pl-4 flex items-center justify-between gap-2 min-w-0">
                        <span className="text-sm font-semibold text-blue-100/90 truncate">
                          [Host Preview] {tile.text}
                        </span>
                        <span className="font-mono-num text-sm font-bold text-amber-300 shrink-0">
                          {formatPoints(tile.points || 0)}
                        </span>
                      </div>
                    ) : (
                      <span className="text-xs font-bold tracking-widest text-amber-300/80">
                        SURVEY ANSWER #{tile.index}
                      </span>
                    )}
                  </div>

                  {/* Back (Revealed Answer) */}
                  <div className="feud-card-face feud-card-back absolute inset-0 flex items-center justify-between rounded-xl border-2 border-amber-400 bg-gradient-to-r from-[#1D4294] via-[#132C69] to-[#0C1E4A] px-5 shadow-lg">
                    <div className="flex items-center gap-3 min-w-0">
                      <span className="font-mono-num text-sm font-black text-amber-300">
                        #{tile.index}
                      </span>
                      <span className="font-display text-lg sm:text-xl font-black text-white uppercase truncate">
                        {tile.text}
                      </span>
                    </div>
                    <span className="rounded-lg bg-gradient-to-b from-amber-300 to-orange-500 px-3 py-1 font-mono-num text-lg font-black text-slate-950 shrink-0">
                      {formatPoints((tile.points || 0) * ff.multiplier)}
                    </span>
                  </div>
                </button>
              </div>
            );
          })}
        </div>

        {/* Host Action Bar */}
        {isHost && (
          <div className="flex flex-wrap items-center justify-between gap-3 border-t border-orange-500/30 pt-4">
            <div className="flex flex-wrap items-center gap-2.5">
              {onAddStrike && (session.phase === 'feud_play' || session.phase === 'feud_faceoff') && (
                <button
                  type="button"
                  onClick={onAddStrike}
                  className="flex items-center gap-1.5 rounded-lg bg-red-600 px-4 py-2.5 text-sm font-bold text-white hover:bg-red-500 transition-colors cursor-pointer"
                >
                  <X className="h-4 w-4 stroke-[3]" />
                  Strike (X)
                </button>
              )}

              {onAwardPot &&
                ff.potScore > 0 &&
                session.phase !== 'feud_round_end' && (
                  <>
                    <button
                      type="button"
                      onClick={() => onAwardPot('A')}
                      className="flex items-center gap-1.5 rounded-lg border border-amber-400/50 bg-amber-400/15 px-3.5 py-2 text-xs font-bold text-amber-300 hover:bg-amber-400/25"
                    >
                      <Award className="h-3.5 w-3.5" />
                      Award Pot to {session.teamNames.A}
                    </button>
                    <button
                      type="button"
                      onClick={() => onAwardPot('B')}
                      className="flex items-center gap-1.5 rounded-lg border border-orange-400/50 bg-orange-500/15 px-3.5 py-2 text-xs font-bold text-orange-300 hover:bg-orange-500/25"
                    >
                      <Award className="h-3.5 w-3.5" />
                      Award Pot to {session.teamNames.B}
                    </button>
                  </>
                )}
            </div>

            <div className="flex flex-wrap items-center gap-2.5">
              {session.phase !== 'feud_round_end' && onEndRound && (
                <button
                  type="button"
                  onClick={onEndRound}
                  className="flex items-center gap-1.5 rounded-lg border border-amber-400/50 bg-amber-400/10 px-3.5 py-2 text-xs font-bold text-amber-300 hover:bg-amber-400/20"
                >
                  End Round
                </button>
              )}

              {session.phase === 'feud_round_end' && onNextRound && (
                <button
                  type="button"
                  onClick={onNextRound}
                  className="flex items-center gap-2 rounded-lg bg-gradient-to-r from-amber-400 to-orange-500 px-5 py-2.5 text-sm font-black text-slate-950 hover:brightness-110 transition-all cursor-pointer"
                >
                  {ff.currentRoundIndex + 1 < ff.totalRounds
                    ? 'Next Survey Round'
                    : ff.settings.fastMoneyEnabled
                      ? 'Launch Fast Money Bonus'
                      : 'Show Final Podium'}
                  <ArrowRight className="h-4 w-4" />
                </button>
              )}

              {onEndGame && (
                <button
                  type="button"
                  onClick={onEndGame}
                  className="flex items-center gap-1.5 rounded-lg border border-blue-700 px-3.5 py-2 text-xs font-semibold text-blue-100 hover:bg-blue-900/50"
                >
                  <Trophy className="h-3.5 w-3.5 text-amber-400" />
                  End Game
                </button>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
