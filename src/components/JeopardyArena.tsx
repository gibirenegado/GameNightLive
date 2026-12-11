import React, { useState } from 'react';
import {
  ArrowLeft,
  Check,
  Eye,
  Minus,
  Plus,
  RefreshCw,
  Sparkles,
  Trophy,
  X,
} from 'lucide-react';
import type { JeopardyQuestionType, LiveSessionState } from '../types';
import { formatPeso } from '../utils/format';
import { CountdownBadge } from './CountdownBadge';

interface JeopardyArenaProps {
  session: LiveSessionState;
  isHost: boolean;
  isProjector?: boolean;
  onSelectClue?: (clueId: string) => void;
  onSetDailyDoubleWager?: (playerId: string, wager: number) => void;
  onOpenBuzzer?: () => void;
  onJudge?: (playerId: string, correct: boolean) => void;
  onRevealAnswer?: () => void;
  onReturnToBoard?: () => void;
  onAdjustScore?: (playerId: string, delta: number) => void;
  onEndGame?: () => void;
}

const QUESTION_TYPE_LABELS: Record<JeopardyQuestionType, string> = {
  identification: 'Identification',
  multiple_choice: 'Multiple Choice',
  true_false: 'True or False',
  fill_in_the_blank: 'Fill in the Blank',
};

export const JeopardyArena: React.FC<JeopardyArenaProps> = ({
  session,
  isHost,
  isProjector = false,
  onSelectClue,
  onSetDailyDoubleWager,
  onOpenBuzzer,
  onJudge,
  onRevealAnswer,
  onReturnToBoard,
  onAdjustScore,
  onEndGame,
}) => {
  const j = session.jeopardy;
  const [ddPlayerId, setDdPlayerId] = useState<string>(session.players[0]?.id || '');
  const [ddWager, setDdWager] = useState<number>(500);

  if (!j) return null;

  const respondent = session.players.find((p) => p.id === j.activeRespondentId);

  // 1. Daily Double Screen
  if (session.phase === 'jeopardy_daily_double' && j.activeClue) {
    const selectedPlayer =
      session.players.find((p) => p.id === ddPlayerId) || session.players[0];
    const maxWager = Math.max(1000, selectedPlayer?.score || 0);

    return (
      <div
        className={
          isProjector
            ? 'mx-auto max-w-4xl w-full h-full flex flex-col justify-center min-h-0'
            : 'mx-auto max-w-4xl space-y-6'
        }
      >
        <div
          className={`rounded-2xl border-2 border-[#FFCC00] bg-gradient-to-b from-[#060CE9] via-[#08158C] to-[#04094E] ${
            isProjector ? 'p-6 space-y-4' : 'p-8 sm:p-12 space-y-6'
          } text-center shadow-[0_0_50px_rgba(6,12,233,0.45)]`}
        >
          <div className="mx-auto inline-flex h-16 w-16 items-center justify-center rounded-full bg-amber-400/20 text-amber-300">
            <Sparkles className="h-9 w-9" />
          </div>
          <div className="space-y-2">
            <p className="text-sm font-semibold text-amber-300">
              {j.activeClue.categoryTitle}
            </p>
            <h2 className="font-display text-4xl sm:text-6xl font-black tracking-tight text-amber-300">
              DAILY DOUBLE!
            </h2>
            <p className="text-sm text-slate-300">
              Only the contestant who selected this clue may wager and answer.
            </p>
          </div>

          {isHost && onSetDailyDoubleWager && (
            <div className="mx-auto max-w-md rounded-xl border border-slate-700 bg-slate-950/90 p-5 text-left space-y-4">
              <div>
                <label className="block text-xs font-medium text-slate-300 mb-1.5">
                  Contestant Taking Daily Double
                </label>
                <select
                  value={selectedPlayer?.id || ''}
                  onChange={(e) => setDdPlayerId(e.target.value)}
                  className="w-full rounded-lg border border-slate-700 bg-slate-900 px-3 py-2 text-sm text-white"
                >
                  {session.players.length === 0 ? (
                    <option value="">No players joined yet</option>
                  ) : (
                    session.players.map((p) => (
                      <option key={p.id} value={p.id}>
                        {p.name} ({formatPeso(p.score)})
                      </option>
                    ))
                  )}
                </select>
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-300 mb-1.5">
                  Wager Amount (₱100 to {formatPeso(maxWager)})
                </label>
                <input
                  type="number"
                  min={100}
                  max={maxWager}
                  step={100}
                  value={ddWager}
                  onChange={(e) => setDdWager(Number(e.target.value) || 100)}
                  className="w-full rounded-lg border border-slate-700 bg-slate-900 px-3 py-2 font-mono-num text-lg font-bold text-amber-300"
                />
              </div>

              <button
                type="button"
                disabled={!selectedPlayer}
                onClick={() =>
                  selectedPlayer &&
                  onSetDailyDoubleWager(selectedPlayer.id, Math.max(100, ddWager))
                }
                className="w-full rounded-lg bg-amber-400 px-4 py-2.5 text-sm font-bold text-slate-950 hover:bg-amber-300 disabled:opacity-50 transition-colors"
              >
                Lock Wager &amp; Reveal Clue
              </button>
              <div className="flex items-center justify-between gap-2 pt-1">
                {onReturnToBoard && (
                  <button
                    type="button"
                    onClick={onReturnToBoard}
                    className="rounded-lg border border-slate-700 px-3 py-1.5 text-xs font-semibold text-slate-300 hover:bg-slate-800 cursor-pointer"
                  >
                    End Round (Back to Board)
                  </button>
                )}
                {onEndGame && (
                  <button
                    type="button"
                    onClick={onEndGame}
                    className="rounded-lg border border-rose-500/40 bg-rose-500/10 px-3 py-1.5 text-xs font-bold text-rose-200 hover:bg-rose-500/20 cursor-pointer"
                  >
                    End Game
                  </button>
                )}
              </div>
            </div>
          )}
        </div>
      </div>
    );
  }

  // 2. Active Clue Screen
  if (session.phase === 'jeopardy_clue' && j.activeClue) {
    const active = j.activeClue;
    const effectiveValue = active.isDailyDouble ? j.wagerAmount : active.value;

    return (
      <div
        className={
          isProjector
            ? 'mx-auto max-w-6xl w-full h-full flex flex-col justify-between gap-3 min-h-0'
            : 'mx-auto max-w-5xl space-y-6'
        }
      >
        <div
          className={`rounded-2xl border-2 border-[#FFCC00]/60 bg-gradient-to-b from-[#060CE9] via-[#07128F] to-[#04094E] shadow-[0_0_50px_rgba(6,12,233,0.4)] ${
            isProjector
              ? 'flex-1 min-h-0 flex flex-col justify-between p-5 gap-3'
              : 'p-6 sm:p-10 space-y-6'
          }`}
        >
          {/* Clue Header */}
          <div className="flex flex-wrap items-center justify-between gap-4 border-b border-blue-400/30 pb-3 shrink-0">
            <div className="space-y-0.5">
              <p className="text-xs font-semibold text-[#FFCC00]">
                {active.categoryTitle} · {QUESTION_TYPE_LABELS[active.questionType]}
                {active.isDailyDouble ? ' · Daily Double' : ''}
              </p>
              <p className="font-mono-num text-2xl sm:text-3xl font-extrabold text-[#FFCC00]">
                {formatPeso(effectiveValue)}
              </p>
            </div>

            <div className="flex items-center gap-3">
              <CountdownBadge
                timerEndsAt={j.timerEndsAt}
                playTicks
                label={
                  j.activeRespondentId
                    ? 'Answer'
                    : j.stealWindowOpen
                      ? 'Steal Window'
                      : 'Buzzer'
                }
              />
              {j.buzzerOpen && !j.activeRespondentId && (
                <span className="rounded-lg border border-emerald-500/40 bg-emerald-500/15 px-3 py-2 text-xs font-bold text-emerald-300">
                  {j.stealWindowOpen ? 'STEAL BUZZER OPEN' : 'BUZZERS OPEN'}
                </span>
              )}
            </div>
          </div>

          {/* Clue Prompt */}
          <div className={isProjector ? 'py-2 text-center space-y-4 my-auto' : 'py-4 text-center space-y-6'}>
            <h2
              className={`font-display font-bold text-white leading-snug ${
                isProjector ? 'text-2xl sm:text-3xl' : 'text-2xl sm:text-4xl'
              }`}
              style={{ textWrap: 'balance' }}
            >
              {active.clue}
            </h2>

            {active.options && active.options.length > 0 && (
              <div className="mx-auto grid max-w-3xl grid-cols-1 sm:grid-cols-2 gap-3 text-left">
                {active.options.map((opt, idx) => (
                  <div
                    key={idx}
                    className="rounded-lg border border-blue-800/80 bg-slate-900/90 px-4 py-3 text-base font-medium text-slate-100"
                  >
                    <span className="font-mono-num font-bold text-amber-400 mr-2.5">
                      {String.fromCharCode(65 + idx)}.
                    </span>
                    {opt}
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Active Respondent Banner */}
          {respondent && (
            <div className="rounded-xl border border-amber-400 bg-amber-400/15 p-4 text-center">
              <p className="text-xs font-semibold text-amber-300">CONTESTANT BUZZED IN</p>
              <p className="mt-1 font-display text-2xl sm:text-3xl font-extrabold text-white">
                {respondent.name}
              </p>
            </div>
          )}

          {/* Last Outcome Banner */}
          {j.lastOutcome && !respondent && (
            <div
              className={`rounded-xl border p-3 text-center text-sm font-semibold ${
                j.lastOutcome.correct
                  ? 'border-emerald-500/40 bg-emerald-500/15 text-emerald-300'
                  : 'border-rose-500/40 bg-rose-500/15 text-rose-300'
              }`}
            >
              {j.lastOutcome.playerName}:{' '}
              {j.lastOutcome.correct ? 'Correct!' : 'Incorrect'}{' '}
              <span className="font-mono-num">
                ({j.lastOutcome.delta >= 0 ? '+' : ''}
                {formatPeso(j.lastOutcome.delta)})
              </span>
            </div>
          )}

          {/* Public Answer Reveal (visible on Projector & Host once revealed) */}
          {active.answerRevealed && active.answer && (
            <div className="rounded-xl border border-emerald-500/50 bg-emerald-500/15 p-5 text-center space-y-1">
              <p className="text-xs font-semibold text-emerald-300">CORRECT RESPONSE</p>
              <p className="font-display text-2xl font-bold text-white">{active.answer}</p>
            </div>
          )}

          {/* Host Private Answer Key & Judging Controls */}
          {isHost && (
            <div className="rounded-xl border border-slate-700 bg-slate-900 p-5 space-y-4">
              {!active.answerRevealed && active.answer && (
                <div className="rounded-lg border border-slate-800 bg-slate-950 px-4 py-3">
                  <p className="text-xs font-semibold text-amber-400">
                    PRIVATE HOST ANSWER KEY (Hidden from Projector)
                  </p>
                  <p className="mt-1 text-base font-bold text-emerald-300">{active.answer}</p>
                </div>
              )}

              <div className="flex flex-wrap items-center justify-between gap-3">
                <div className="flex flex-wrap items-center gap-2.5">
                  {respondent && onJudge && (
                    <>
                      <button
                        type="button"
                        onClick={() => onJudge(respondent.id, true)}
                        className="flex items-center gap-1.5 rounded-lg bg-emerald-500 px-4 py-2.5 text-sm font-bold text-slate-950 hover:bg-emerald-400 transition-colors"
                      >
                        <Check className="h-4 w-4" />
                        Correct (+{formatPeso(effectiveValue)})
                      </button>
                      <button
                        type="button"
                        onClick={() => onJudge(respondent.id, false)}
                        className="flex items-center gap-1.5 rounded-lg bg-rose-600 px-4 py-2.5 text-sm font-bold text-white hover:bg-rose-500 transition-colors"
                      >
                        <X className="h-4 w-4" />
                        Wrong (-{formatPeso(effectiveValue)})
                      </button>
                    </>
                  )}

                  {!respondent && !active.answerRevealed && onOpenBuzzer && (
                    <button
                      type="button"
                      onClick={onOpenBuzzer}
                      className="flex items-center gap-1.5 rounded-lg border border-amber-400/50 bg-amber-400/15 px-4 py-2 text-sm font-semibold text-amber-300 hover:bg-amber-400/25 transition-colors"
                    >
                      <RefreshCw className="h-4 w-4" />
                      {j.buzzerOpen ? 'Reset Buzzer Timer' : 'Re-Open Buzzers'}
                    </button>
                  )}

                  {!active.answerRevealed && onRevealAnswer && (
                    <button
                      type="button"
                      onClick={onRevealAnswer}
                      className="flex items-center gap-1.5 rounded-lg border border-slate-700 bg-slate-950 px-4 py-2 text-sm font-semibold text-slate-200 hover:bg-slate-800 transition-colors"
                    >
                      <Eye className="h-4 w-4" />
                      Reveal Answer
                    </button>
                  )}
                </div>

                <div className="flex items-center gap-2">
                  {onReturnToBoard && (
                    <button
                      type="button"
                      onClick={onReturnToBoard}
                      className="flex items-center gap-1.5 rounded-lg bg-amber-400 px-4 py-2.5 text-sm font-bold text-slate-950 hover:bg-amber-300 transition-colors cursor-pointer"
                    >
                      <ArrowLeft className="h-4 w-4" />
                      End Round (Back to Board)
                    </button>
                  )}
                  {onEndGame && (
                    <button
                      type="button"
                      onClick={onEndGame}
                      className="flex items-center gap-1.5 rounded-lg border border-rose-500/40 bg-rose-500/15 px-3.5 py-2.5 text-xs font-bold text-rose-200 hover:bg-rose-500/25 transition-colors cursor-pointer"
                    >
                      <Trophy className="h-4 w-4" />
                      End Game
                    </button>
                  )}
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Live Scoreboard Strip */}
        <JeopardyScoreStrip
          players={session.players}
          isHost={isHost}
          isProjector={isProjector}
          onAdjustScore={onAdjustScore}
        />
      </div>
    );
  }

  // 3. Main Jeopardy Board
  return (
    <div
      className={
        isProjector
          ? 'mx-auto max-w-7xl w-full h-full flex flex-col justify-between gap-3 min-h-0'
          : 'mx-auto max-w-7xl space-y-6'
      }
    >
      <div className="flex flex-wrap items-center justify-between gap-4 shrink-0">
        <div>
          <h2 className={`font-display font-bold text-white ${isProjector ? 'text-xl' : 'text-2xl'}`}>
            {session.gameTitle}
          </h2>
          {!isProjector && (
            <p className="text-xs text-slate-400">
              Select a monetary tile to launch the clue for contestants
            </p>
          )}
        </div>
        {isHost && onEndGame && (
          <button
            type="button"
            onClick={onEndGame}
            className="flex items-center gap-2 rounded-lg border border-rose-500/40 bg-rose-500/15 px-4 py-2 text-xs font-bold text-rose-200 hover:bg-rose-500/25 transition-colors cursor-pointer"
          >
            <Trophy className="h-4 w-4 text-amber-300" />
            End Game &amp; Show Podium
          </button>
        )}
      </div>

      {/* Category & Clue Grid */}
      <div className={isProjector ? 'flex-1 min-h-0 overflow-hidden' : 'overflow-x-auto pb-2'}>
        <div
          className={`grid gap-2.5 ${isProjector ? 'h-full' : 'min-w-[680px]'}`}
          style={{
            gridTemplateColumns: `repeat(${j.categories.length}, minmax(0, 1fr))`,
          }}
        >
          {j.categories.map((cat) => (
            <div
              key={cat.id}
              className={isProjector ? 'flex flex-col gap-2 min-h-0' : 'space-y-3'}
            >
              {/* Category Header */}
              <div
                className={`flex items-center justify-center rounded-xl border-2 border-blue-400/70 bg-gradient-to-b from-[#0A1D9E] to-[#060CE9] px-2.5 text-center shadow-lg ${
                  isProjector ? 'h-14 shrink-0' : 'h-20'
                }`}
              >
                <span className="font-display text-xs sm:text-sm font-extrabold uppercase tracking-wide text-white leading-tight line-clamp-2 drop-shadow">
                  {cat.title}
                </span>
              </div>

              {/* Clue Cells */}
              {cat.clues.map((clue) => {
                const used = clue.revealed;
                return (
                  <button
                    key={clue.id}
                    type="button"
                    disabled={!isHost || used}
                    onClick={() => onSelectClue && onSelectClue(clue.id)}
                    className={`flex w-full items-center justify-center rounded-xl border-2 font-mono-num font-black transition-transform ${
                      isProjector
                        ? 'flex-1 min-h-0 text-lg sm:text-xl'
                        : 'h-20 text-xl sm:text-2xl'
                    } ${
                      used
                        ? 'border-blue-950/80 bg-[#03093A]/60 text-blue-900/70 cursor-default'
                        : isHost
                          ? 'border-blue-500/70 bg-gradient-to-b from-[#060CE9] to-[#07118C] text-[#FFCC00] hover:scale-[1.02] hover:border-[#FFCC00] hover:brightness-110 cursor-pointer shadow-lg'
                          : 'border-blue-500/70 bg-gradient-to-b from-[#060CE9] to-[#07118C] text-[#FFCC00] cursor-default shadow-lg'
                    }`}
                  >
                    {used ? '—' : formatPeso(clue.value)}
                  </button>
                );
              })}
            </div>
          ))}
        </div>
      </div>

      {/* Scoreboard Strip below the board */}
      <JeopardyScoreStrip
        players={session.players}
        isHost={isHost}
        isProjector={isProjector}
        onAdjustScore={onAdjustScore}
      />
    </div>
  );
};

const JeopardyScoreStrip: React.FC<{
  players: LiveSessionState['players'];
  isHost: boolean;
  isProjector?: boolean;
  onAdjustScore?: (playerId: string, delta: number) => void;
}> = ({ players, isHost, isProjector = false, onAdjustScore }) => {
  const sorted = [...players].sort((a, b) => b.score - a.score);

  return (
    <div
      className={`rounded-xl border border-blue-800/70 bg-[#040B47]/90 shrink-0 ${
        isProjector ? 'p-2.5' : 'p-4'
      }`}
    >
      <div className="mb-2 flex items-center justify-between">
        <h3 className="font-display text-xs sm:text-sm font-bold text-blue-100">
          Live Contestant Scoreboard
        </h3>
        <span className="text-xs text-blue-300/70 font-mono-num">
          {players.length} Contestants
        </span>
      </div>

      {sorted.length === 0 ? (
        <p className="text-xs text-blue-300/70">No contestants connected yet.</p>
      ) : (
        <div
          className={`grid gap-2 ${
            isProjector
              ? 'grid-cols-2 sm:grid-cols-4 md:grid-cols-6'
              : 'grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3'
          }`}
        >
          {(isProjector ? sorted.slice(0, 12) : sorted).map((p) => (
            <div
              key={p.id}
              className={`flex items-center justify-between gap-2 rounded-lg border border-blue-700/60 bg-[#060CE9]/40 ${
                isProjector ? 'px-2.5 py-1.5' : 'px-3.5 py-2.5'
              }`}
            >
              <div className="min-w-0">
                <p className="text-sm font-semibold text-white truncate">{p.name}</p>
                <p
                  className={`font-mono-num text-base font-extrabold ${
                    p.score < 0 ? 'text-rose-400' : 'text-[#FFCC00]'
                  }`}
                >
                  {formatPeso(p.score)}
                </p>
              </div>
              {isHost && onAdjustScore && (
                <div className="flex items-center gap-1 shrink-0">
                  <button
                    type="button"
                    onClick={() => onAdjustScore(p.id, -100)}
                    className="rounded border border-slate-700 p-1 text-slate-400 hover:bg-slate-800 hover:text-white"
                    title="Subtract ₱100"
                  >
                    <Minus className="h-3.5 w-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={() => onAdjustScore(p.id, 100)}
                    className="rounded border border-slate-700 p-1 text-slate-400 hover:bg-slate-800 hover:text-white"
                    title="Add ₱100"
                  >
                    <Plus className="h-3.5 w-3.5" />
                  </button>
                </div>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
};
