import React, { useEffect, useState } from 'react';
import confetti from 'canvas-confetti';
import { Award, Check, DoorClosed, Trophy } from 'lucide-react';
import type { LiveSessionState } from '../types';
import { formatPeso, formatPoints } from '../utils/format';

interface WinnersPodiumProps {
  session: LiveSessionState;
  isHost: boolean;
  isProjector?: boolean;
  onCloseSession?: () => void;
  onBackToLibrary?: () => void;
}

export const WinnersPodium: React.FC<WinnersPodiumProps> = ({
  session,
  isHost,
  isProjector = false,
  onCloseSession,
  onBackToLibrary,
}) => {
  const [confirmClose, setConfirmClose] = useState(false);

  useEffect(() => {
    confetti({
      particleCount: 110,
      spread: 80,
      origin: { y: 0.6 },
    });
  }, []);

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
                {session.mode === 'family_feud' || session.mode === 'smarter_5th_grader'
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
                  {session.mode === 'family_feud' || session.mode === 'smarter_5th_grader'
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
