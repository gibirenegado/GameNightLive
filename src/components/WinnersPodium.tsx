import React, { useEffect, useRef, useState } from 'react';
import confetti from 'canvas-confetti';
import { Award, Check, DoorClosed, Moon, RotateCcw, Trophy, Volume2 } from 'lucide-react';
import type { LiveSessionState } from '../types';
import { formatPeso, formatPoints } from '../utils/format';
import { getMafiaRolePresentation } from '../utils/mafia';
import { soundEngine } from '../utils/sound';
import { MafiaRoleArtwork } from './MafiaRoleArtwork';

interface WinnersPodiumProps {
  session: LiveSessionState;
  isHost: boolean;
  isProjector?: boolean;
  onMafiaPlayAgain?: () => void;
  onScatterPlayAgain?: () => void;
  onCloseSession?: () => void;
  onBackToLibrary?: () => void;
}

export const WinnersPodium: React.FC<WinnersPodiumProps> = ({
  session,
  isHost,
  isProjector = false,
  onMafiaPlayAgain,
  onScatterPlayAgain,
  onCloseSession,
  onBackToLibrary,
}) => {
  const [confirmClose, setConfirmClose] = useState(false);
  const spokenMafiaGameOverRef = useRef(false);

  useEffect(() => {
    confetti({
      particleCount: 110,
      spread: 80,
      origin: { y: 0.6 },
    });
  }, []);

  const mafiaState = session.mode === 'mafia_werewolf' ? session.mafiaWerewolf : undefined;
  useEffect(() => {
    if (!mafiaState || !isHost || spokenMafiaGameOverRef.current) return;
    if (mafiaState.settings.voiceModeratorEnabled && mafiaState.narration?.text) {
      spokenMafiaGameOverRef.current = true;
      soundEngine.speakMafiaNarration(mafiaState.narration.text, mafiaState.settings.theme, {
        delayMs: mafiaState.narration.cueDelayMs ?? 1100,
        rate: mafiaState.settings.voiceRate,
        dedupeKey: `${session.pin}:${mafiaState.narration.nonce}`,
      });
    }
  }, [mafiaState, isHost, session.pin]);

  if (mafiaState) {
    const theme = mafiaState.settings.theme;
    const revealedList = mafiaState.players;
    const winnerBorder =
      mafiaState.winnerFaction === 'mafia'
        ? 'border-rose-500/45 bg-rose-950/35'
        : mafiaState.winnerFaction === 'jester'
          ? 'border-purple-500/45 bg-purple-950/35'
          : 'border-emerald-500/45 bg-emerald-950/35';

    return (
      <div
        className={
          isProjector
            ? 'mx-auto max-w-6xl w-full h-full flex flex-col justify-between gap-3 py-1 min-h-0 overflow-hidden'
            : 'mx-auto max-w-6xl space-y-6 py-4'
        }
      >
        {/* Winner Header */}
        <div className={`rounded-2xl border p-5 sm:p-6 text-center space-y-2 shrink-0 ${winnerBorder}`}>
          <div className="mx-auto inline-flex h-12 w-12 items-center justify-center rounded-full bg-slate-950/70 text-amber-300">
            <Moon className="h-6 w-6" />
          </div>
          <h2 className="font-display text-2xl sm:text-4xl font-extrabold text-white">
            {mafiaState.winnerHeadline || 'Match Complete'}
          </h2>
          <p className="text-sm text-slate-200 max-w-2xl mx-auto">
            {mafiaState.narration?.text || 'All secret identities are now revealed.'}
          </p>

          <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
            {isHost && onMafiaPlayAgain && (
              <button
                type="button"
                onClick={onMafiaPlayAgain}
                className="inline-flex items-center gap-2 rounded-lg bg-emerald-500 px-5 py-2.5 text-sm font-bold text-slate-950 hover:bg-emerald-400 transition-colors cursor-pointer"
              >
                <RotateCcw className="h-4 w-4" />
                Play Again (Same Lobby)
              </button>
            )}
            {isHost && mafiaState.narration?.text && (
              <button
                type="button"
                onClick={() =>
                  soundEngine.speakMafiaNarration(mafiaState.narration!.text, theme)
                }
                className="inline-flex items-center gap-2 rounded-lg border border-slate-700 bg-slate-900 px-4 py-2.5 text-xs font-semibold text-slate-200 hover:bg-slate-800 cursor-pointer"
              >
                <Volume2 className="h-4 w-4 text-amber-300" />
                Replay Winner Narration
              </button>
            )}
          </div>
        </div>

        {/* All Revealed Secret Roles */}
        <div
          className={`grid grid-cols-1 lg:grid-cols-12 gap-4 ${
            isProjector ? 'flex-1 min-h-0 overflow-hidden' : ''
          }`}
        >
          <div className="lg:col-span-8 rounded-xl border border-slate-800 bg-slate-900/90 p-4 flex flex-col min-h-0">
            <div className="flex items-center justify-between gap-2 pb-3 border-b border-slate-800 shrink-0">
              <h3 className="font-display text-sm font-bold text-white">
                Secret Roles Revealed ({revealedList.length})
              </h3>
              <span className="text-xs text-slate-400">
                {theme === 'werewolf' ? 'Werewolf Village' : 'Mafia Noir'}
              </span>
            </div>
            <div
              className={`grid grid-cols-1 sm:grid-cols-2 gap-2.5 pt-3 ${
                isProjector ? 'overflow-hidden content-start' : 'max-h-[380px] overflow-y-auto pr-1'
              }`}
            >
              {(isProjector ? revealedList.slice(0, 12) : revealedList).map((entry) => {
                const roleId = entry.revealedRole || 'townsperson';
                const pres = getMafiaRolePresentation(roleId, theme);
                const playerScore =
                  session.players.find((p) => p.id === entry.playerId)?.score || 0;
                return (
                  <div
                    key={entry.playerId}
                    className={`flex items-center justify-between gap-3 rounded-xl border px-3 py-2.5 ${
                      entry.alive
                        ? 'border-slate-700 bg-slate-950/90'
                        : 'border-slate-800/70 bg-slate-950/45 opacity-80'
                    }`}
                  >
                    <div className="flex items-center gap-2.5 min-w-0">
                      <MafiaRoleArtwork role={roleId} theme={theme} className="h-10 w-10 shrink-0" />
                      <div className="min-w-0">
                        <p className="text-sm font-bold text-white truncate">
                          {entry.playerName}
                        </p>
                        <p className="text-xs text-slate-300">
                          {pres.name} · {entry.alive ? 'Survived' : 'Eliminated'}
                        </p>
                      </div>
                    </div>
                    <span className="font-mono-num text-xs font-bold text-amber-300 shrink-0">
                      {formatPoints(playerScore)}
                    </span>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Night-by-Night Action Log */}
          <div className="lg:col-span-4 rounded-xl border border-slate-800 bg-slate-900/90 p-4 flex flex-col min-h-0">
            <h3 className="font-display text-sm font-bold text-white pb-3 border-b border-slate-800 shrink-0">
              Chronicle ({(mafiaState.nightLog || []).length})
            </h3>
            <div
              className={`space-y-2 pt-3 ${
                isProjector ? 'overflow-hidden' : 'max-h-[380px] overflow-y-auto pr-1'
              }`}
            >
              {!mafiaState.nightLog || mafiaState.nightLog.length === 0 ? (
                <p className="text-xs text-slate-400">No round actions logged.</p>
              ) : (
                (isProjector ? mafiaState.nightLog.slice(-6) : mafiaState.nightLog).map(
                  (item, idx) => (
                    <div
                      key={`${item.round}-${idx}`}
                      className="rounded-lg border border-slate-800 bg-slate-950/70 px-3 py-2 text-xs text-slate-300 space-y-0.5"
                    >
                      <p className="font-mono-num font-bold text-amber-300">
                        Round {item.round}
                      </p>
                      {item.mafiaTargetName && (
                        <p>
                          Target: {item.mafiaTargetName}
                          {item.wasSaved ? ' (Saved!)' : ''}
                        </p>
                      )}
                      {item.detectiveTargetName && (
                        <p>
                          Investigated: {item.detectiveTargetName} (
                          {item.detectiveVerdict === 'mafia' ? 'Guilty' : 'Innocent'})
                        </p>
                      )}
                      {item.dayEliminated && (
                        <p className="text-rose-300">
                          Day Vote: {item.dayEliminated.playerName} (
                          {getMafiaRolePresentation(item.dayEliminated.role, theme).name})
                        </p>
                      )}
                    </div>
                  )
                )
              )}
            </div>
          </div>
        </div>

        {/* Host Session Lifecycle Controls */}
        {isHost && (
          <div className="rounded-xl border border-slate-800 bg-slate-900/90 p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <h4 className="font-display text-base font-bold text-white">Session Lifecycle</h4>
              <p className="text-xs text-slate-400">
                Play again with everyone still in the room, or close the PIN to return to the library.
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-3">
              {onBackToLibrary && (
                <button
                  type="button"
                  onClick={onBackToLibrary}
                  className="flex items-center gap-2 rounded-lg border border-slate-700 px-4 py-2 text-sm font-semibold text-slate-200 hover:bg-slate-800 transition-colors cursor-pointer"
                >
                  <Check className="h-4 w-4 text-emerald-400" />
                  Keep Results &amp; Return to Library
                </button>
              )}
              {onCloseSession && !confirmClose && (
                <button
                  type="button"
                  onClick={() => setConfirmClose(true)}
                  className="flex items-center gap-2 rounded-lg bg-rose-600 px-4 py-2 text-sm font-bold text-white hover:bg-rose-500 transition-colors cursor-pointer"
                >
                  <DoorClosed className="h-4 w-4" />
                  Fully Close Active Session
                </button>
              )}
              {onCloseSession && confirmClose && (
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => setConfirmClose(false)}
                    className="rounded-lg border border-slate-700 px-3 py-2 text-xs text-slate-300"
                  >
                    Cancel
                  </button>
                  <button
                    type="button"
                    onClick={onCloseSession}
                    className="rounded-lg bg-rose-600 px-4 py-2 text-xs font-bold text-white hover:bg-rose-500"
                  >
                    Confirm Disconnect &amp; Clear PIN
                  </button>
                </div>
              )}
            </div>
          </div>
        )}
      </div>
    );
  }

  const entries =
    session.mode === 'family_feud'
      ? [
          {
            id: 'A',
            name: session.teamNames.A,
            score: session.teamScores.A,
            subtitle: `${session.players.filter((p) => p.team === 'A').length} team members`,
          },
          {
            id: 'B',
            name: session.teamNames.B,
            score: session.teamScores.B,
            subtitle: `${session.players.filter((p) => p.team === 'B').length} team members`,
          },
        ].sort((a, b) => b.score - a.score)
      : [...session.players]
          .sort((a, b) => b.score - a.score)
          .map((p) => {
            const territories =
              session.mode === 'the_floor'
                ? session.theFloor?.categories.filter((c) => c.ownerPlayerId === p.id).length || 0
                : 0;
            return {
              id: p.id,
              name: p.name,
              score: p.score,
              subtitle:
                session.mode === 'the_floor'
                  ? `${territories} ${territories === 1 ? 'territory' : 'territories'} won`
                  : p.connected
                    ? 'Connected'
                    : 'Disconnected',
            };
          });

  const top3 = entries.slice(0, 3);

  // Order visually on podium: 2nd | 1st | 3rd (or 1st | 2nd for 2 teams)
  const podiumSlots =
    top3.length >= 3
      ? [
          {
            rank: 2,
            entry: top3[1],
            height: isProjector ? 'h-24' : 'h-32',
            accent: 'border-slate-400 bg-slate-800/80',
          },
          {
            rank: 1,
            entry: top3[0],
            height: isProjector ? 'h-32' : 'h-44',
            accent: 'border-amber-400 bg-amber-500/15',
          },
          {
            rank: 3,
            entry: top3[2],
            height: isProjector ? 'h-20' : 'h-24',
            accent: 'border-amber-700 bg-amber-900/20',
          },
        ]
      : top3.map((entry, idx) => ({
          rank: idx + 1,
          entry,
          height: isProjector ? (idx === 0 ? 'h-28' : 'h-22') : idx === 0 ? 'h-40' : 'h-28',
          accent:
            idx === 0
              ? 'border-amber-400 bg-amber-500/15'
              : 'border-slate-600 bg-slate-800/80',
        }));

  return (
    <div
      className={
        isProjector
          ? 'mx-auto max-w-5xl w-full h-full flex flex-col justify-between gap-3 py-1 min-h-0 overflow-hidden'
          : 'mx-auto max-w-5xl space-y-8 py-6'
      }
    >
      <div className="text-center space-y-1 shrink-0">
        <div
          className={`mx-auto inline-flex items-center justify-center rounded-full bg-amber-400/15 text-amber-400 ${
            isProjector ? 'h-10 w-10' : 'h-14 w-14'
          }`}
        >
          <Trophy className={isProjector ? 'h-5 w-5' : 'h-8 w-8'} />
        </div>
        <h2
          className={`font-display font-extrabold text-white ${
            isProjector ? 'text-2xl sm:text-3xl' : 'text-3xl sm:text-4xl'
          }`}
        >
          Final Broadcast Standings
        </h2>
        <p className="text-xs sm:text-sm text-slate-400">
          {session.mode === 'deal_or_no_deal' && session.dealOrNoDeal?.outcomeSummary
            ? `${session.dealOrNoDeal.outcomeSummary.headline} · ${session.dealOrNoDeal.outcomeSummary.subtext}`
            : `${session.gameTitle} · Match results saved to History`}
        </p>
      </div>

      {/* Top 3 Podium */}
      {top3.length > 0 ? (
        <div className="flex flex-col sm:flex-row items-stretch sm:items-end justify-center gap-3 shrink-0">
          {podiumSlots.map((slot) => (
            <div
              key={slot.entry.id}
              className={`flex-1 max-w-xs mx-auto sm:mx-0 w-full rounded-xl border ${
                isProjector ? 'p-3' : 'p-5'
              } flex flex-col justify-between text-center ${slot.accent} ${slot.height}`}
            >
              <div className="space-y-0.5">
                <p className="font-mono-num text-[11px] font-bold text-amber-300">
                  #{slot.rank} PLACE
                </p>
                <h3 className="font-display text-lg sm:text-xl font-bold text-white truncate">
                  {slot.entry.name}
                </h3>
                {!isProjector && (
                  <p className="text-xs text-slate-400">{slot.entry.subtitle}</p>
                )}
              </div>
              <p className="font-mono-num text-xl sm:text-2xl font-extrabold text-amber-300">
                {session.mode === 'family_feud' ||
                session.mode === 'smarter_5th_grader' ||
                session.mode === 'scattergories'
                  ? formatPoints(slot.entry.score)
                  : formatPeso(slot.entry.score)}
              </p>
            </div>
          ))}
        </div>
      ) : (
        <div className="rounded-xl border border-slate-800 bg-slate-900 p-8 text-center text-slate-400">
          No contestant scores recorded in this session.
        </div>
      )}

      {/* Scattergories Superlative Awards */}
      {session.mode === 'scattergories' &&
        session.scattergories &&
        session.scattergories.superlatives.length > 0 && (
          <div className="shrink-0 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
            {session.scattergories.superlatives.map((award) => (
              <div
                key={award.id}
                className="rounded-xl border border-amber-400/40 bg-[#12192B] px-4 py-3 text-center space-y-0.5"
              >
                <p className="text-[11px] font-semibold text-amber-300">{award.title}</p>
                <p className="font-display text-base font-extrabold text-white truncate">
                  {award.playerName}
                </p>
                <p className="font-mono-num text-xs text-emerald-400">{award.statLabel}</p>
              </div>
            ))}
          </div>
        )}

      {/* Full Leaderboard */}
      {entries.length > 0 && (
        <div
          className={`rounded-xl border border-slate-800 bg-slate-900 overflow-hidden ${
            isProjector ? 'flex-1 min-h-0 flex flex-col' : ''
          }`}
        >
          <div className="border-b border-slate-800 px-5 py-2.5 flex items-center justify-between shrink-0">
            <h3 className="font-display text-sm font-bold text-white flex items-center gap-2">
              <Award className="h-4 w-4 text-amber-400" />
              Complete Leaderboard
            </h3>
            <span className="text-xs text-slate-400 font-mono-num">
              {entries.length} {session.mode === 'family_feud' ? 'Teams' : 'Contestants'}
            </span>
          </div>
          <div
            className={
              isProjector
                ? 'grid grid-cols-1 sm:grid-cols-2 divide-y sm:divide-y-0 sm:gap-x-4 px-3 py-2 overflow-hidden content-start'
                : 'divide-y divide-slate-800/80'
            }
          >
            {(isProjector ? entries.slice(0, 12) : entries).map((entry, idx) => (
              <div
                key={entry.id}
                className={`flex items-center justify-between ${
                  isProjector ? 'px-2 py-1.5 text-xs border-b border-slate-800/50' : 'px-5 py-3 text-sm'
                }`}
              >
                <div className="flex items-center gap-3 min-w-0">
                  <span className="font-mono-num text-xs font-bold text-slate-400 w-6 shrink-0">
                    #{idx + 1}
                  </span>
                  <span className="font-semibold text-white truncate">{entry.name}</span>
                  {!isProjector && (
                    <span className="text-xs text-slate-500 hidden sm:inline">
                      {entry.subtitle}
                    </span>
                  )}
                </div>
                <span className="font-mono-num font-bold text-amber-300 shrink-0">
                  {session.mode === 'family_feud' ||
                  session.mode === 'smarter_5th_grader' ||
                  session.mode === 'scattergories'
                    ? formatPoints(entry.score)
                    : formatPeso(entry.score)}
                </span>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Host Session Close Controls */}
      {isHost && (
        <div className="rounded-xl border border-slate-800 bg-slate-900/90 p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h4 className="font-display text-base font-bold text-white">
              Session Lifecycle
            </h4>
            <p className="text-xs text-slate-400">
              Keep this podium visible on the projector, or fully close the active PIN and disconnect players.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-3">
            {session.mode === 'scattergories' && onScatterPlayAgain && (
              <button
                type="button"
                onClick={onScatterPlayAgain}
                className="flex items-center gap-2 rounded-lg bg-amber-400 px-4 py-2 text-sm font-bold text-slate-950 hover:bg-amber-300 transition-colors cursor-pointer"
              >
                <RotateCcw className="h-4 w-4" />
                Play Again (Same Lobby)
              </button>
            )}
            {onBackToLibrary && (
              <button
                type="button"
                onClick={onBackToLibrary}
                className="flex items-center gap-2 rounded-lg border border-slate-700 px-4 py-2 text-sm font-semibold text-slate-200 hover:bg-slate-800 transition-colors"
              >
                <Check className="h-4 w-4 text-emerald-400" />
                Keep Results &amp; Return to Library
              </button>
            )}
            {onCloseSession && !confirmClose && (
              <button
                type="button"
                onClick={() => setConfirmClose(true)}
                className="flex items-center gap-2 rounded-lg bg-rose-600 px-4 py-2 text-sm font-bold text-white hover:bg-rose-500 transition-colors"
              >
                <DoorClosed className="h-4 w-4" />
                Fully Close Active Session
              </button>
            )}
            {onCloseSession && confirmClose && (
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => setConfirmClose(false)}
                  className="rounded-lg border border-slate-700 px-3 py-2 text-xs text-slate-300"
                >
                  Cancel
                </button>
                <button
                  type="button"
                  onClick={onCloseSession}
                  className="rounded-lg bg-rose-600 px-4 py-2 text-xs font-bold text-white hover:bg-rose-500"
                >
                  Confirm Disconnect &amp; Clear PIN
                </button>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
};
