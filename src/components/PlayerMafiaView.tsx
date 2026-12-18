import React, { useState } from 'react';
import {
  CheckCircle2,
  Crosshair,
  Eye,
  EyeOff,
  FastForward,
  LogOut,
  Moon,
  Search,
  Shield,
  Skull,
  Sparkles,
  Sun,
  Users,
  Vote,
} from 'lucide-react';
import type { LiveSessionState } from '../types';
import { getMafiaFactionNames, getMafiaRolePresentation } from '../utils/mafia';
import { CountdownBadge } from './CountdownBadge';
import { MafiaNightSleepGraphic, MafiaRoleArtwork } from './MafiaRoleArtwork';

interface PlayerMafiaViewProps {
  session: LiveSessionState;
  playerId: string;
  onReady: () => void;
  onNightAction: (payload: {
    actionType:
      | 'mafia_select'
      | 'mafia_confirm'
      | 'doctor_protect'
      | 'detective_inspect'
      | 'detective_done'
      | 'vigilante_shot'
      | 'hunter_revenge';
    targetPlayerId?: string;
    holdFire?: boolean;
  }) => void;
  onSkipToVote: () => void;
  onCastVote: (targetPlayerId: string) => void;
  onLeaveSession: () => void;
}

export const PlayerMafiaView: React.FC<PlayerMafiaViewProps> = ({
  session,
  playerId,
  onReady,
  onNightAction,
  onSkipToVote,
  onCastVote,
  onLeaveSession,
}) => {
  const m = session.mafiaWerewolf;
  const [roleFlipped, setRoleFlipped] = useState(false);
  const [privacyHidden, setPrivacyHidden] = useState(false);

  if (!m) return null;

  const me = session.players.find((p) => p.id === playerId);
  const myRole = m.myRole || 'townsperson';
  const rolePres = getMafiaRolePresentation(myRole, m.theme);
  const f = getMafiaFactionNames(m.theme);
  const isNight = session.phase === 'mafia_night';
  const livingPlayers = m.players.filter((p) => p.alive);

  const isPendingHunterRevenge = m.pendingRevengeHunterId === playerId;
  const canRevealRoleInHud = session.phase !== 'mafia_role_reveal';

  const vibrateTap = () => {
    if (typeof navigator !== 'undefined' && navigator.vibrate) {
      navigator.vibrate(35);
    }
  };

  // Determine whether it's currently this player's turn in Night phase
  const isMyMafiaTurn =
    isNight && m.myAlive && myRole === 'mafia' && m.nightStage === 'mafia_turn';
  const isMyDoctorTurn =
    isNight &&
    m.myAlive &&
    myRole === 'doctor' &&
    m.nightStage === 'doctor_turn' &&
    !m.myNightActionDone;
  const isMyDetectiveTurn =
    isNight && m.myAlive && myRole === 'detective' && m.nightStage === 'detective_turn';
  const isMyVigilanteTurn =
    isNight &&
    m.myAlive &&
    myRole === 'vigilante' &&
    m.nightStage === 'vigilante_turn' &&
    !m.myNightActionDone &&
    !m.myVigilanteShotUsed;

  const shellPalette = isNight
    ? 'border-sky-500/30 bg-[#0A0D1C]'
    : 'border-amber-500/35 bg-[#170C0E]';

  return (
    <div className="mx-auto max-w-lg px-4 py-5 space-y-4 select-none">
      {/* Compact Anti-Peek Privacy Header */}
      <div
        className={`rounded-2xl border p-4 flex items-center justify-between gap-3 shadow-lg ${shellPalette}`}
      >
        <div className="min-w-0 space-y-0.5">
          <div className="flex items-center gap-1.5 text-xs font-semibold text-slate-300">
            {isNight ? (
              <Moon className="h-3.5 w-3.5 text-sky-400 shrink-0" />
            ) : (
              <Sun className="h-3.5 w-3.5 text-amber-400 shrink-0" />
            )}
            <span>PIN {session.pin}</span>
            <span aria-hidden="true">·</span>
            <span className={m.myAlive ? 'text-emerald-300' : 'text-rose-300'}>
              {m.myAlive ? 'Alive' : 'Ghost'}
            </span>
          </div>
          <h2 className="font-display text-lg font-extrabold text-white truncate">
            {me?.name || 'Player'}
          </h2>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          {(m.timerEndsAt || m.timerPaused) && (
            <CountdownBadge
              timerEndsAt={m.timerEndsAt}
              pausedSecondsLeft={m.timerPausedRemainingSec ?? null}
            />
          )}
          {canRevealRoleInHud && (
            <button
              type="button"
              onClick={() => setPrivacyHidden((prev) => !prev)}
              className="min-h-[44px] flex items-center gap-1.5 rounded-xl border border-slate-700 bg-slate-900/95 px-3 py-2 text-xs font-bold text-slate-200 hover:bg-slate-800 cursor-pointer"
              title="Toggle secret role visibility to prevent shoulder-surfing"
            >
              {privacyHidden ? (
                <>
                  <Eye className="h-4 w-4 text-amber-300" />
                  <span>Show Role</span>
                </>
              ) : (
                <>
                  <EyeOff className="h-4 w-4 text-slate-400" />
                  <span>Hide Role</span>
                </>
              )}
            </button>
          )}
        </div>
      </div>

      {/* Private Role Strip (when unhidden outside role reveal) */}
      {canRevealRoleInHud && !privacyHidden && session.phase !== 'game_over' && (
        <div
          className={`rounded-xl border px-4 py-3 flex items-center justify-between gap-3 ${rolePres.borderClass} ${rolePres.badgeBgClass}`}
        >
          <div className="flex items-center gap-3 min-w-0">
            <MafiaRoleArtwork role={myRole} theme={m.theme} className="h-11 w-11 shrink-0" />
            <div className="min-w-0">
              <p className={`text-xs font-bold ${rolePres.badgeTextClass}`}>
                {rolePres.name} · {rolePres.teamLabel}
              </p>
              <p className="text-xs text-slate-300 truncate">{rolePres.nightActionLabel}</p>
            </div>
          </div>
          {myRole === 'mafia' && m.myTeammates.length > 0 && (
            <div className="text-right text-[11px] text-rose-200 shrink-0">
              Allies: {m.myTeammates.map((t) => t.playerName).join(', ')}
            </div>
          )}
        </div>
      )}

      {/* Moderator Subtitle Card */}
      {m.narration && (
        <div className="rounded-xl border border-white/10 bg-slate-950/90 px-4 py-3">
          <p className="text-[11px] font-semibold text-amber-300 mb-0.5">Moderator</p>
          <p className="text-sm text-slate-100 leading-snug">{m.narration.text}</p>
        </div>
      )}

      {/* HUNTER / VIGILANTE FINAL REVENGE SHOT OVERRIDE */}
      {isPendingHunterRevenge && (
        <div className="rounded-2xl border-2 border-amber-400 bg-amber-950/50 p-5 space-y-4">
          <div className="flex items-center gap-3">
            <Crosshair className="h-7 w-7 text-amber-300 shrink-0" />
            <div>
              <h3 className="font-display text-lg font-extrabold text-white">
                Final Shot Unlocked!
              </h3>
              <p className="text-xs text-amber-100/90">
                As the fallen {f.vigilanteName}, take one living player down with you right now.
              </p>
            </div>
          </div>
          <div className="grid grid-cols-1 gap-2.5">
            {livingPlayers
              .filter((p) => p.playerId !== playerId)
              .map((p) => (
                <button
                  key={p.playerId}
                  type="button"
                  onClick={() => {
                    vibrateTap();
                    onNightAction({
                      actionType: 'hunter_revenge',
                      targetPlayerId: p.playerId,
                    });
                  }}
                  className="min-h-[48px] w-full rounded-xl border border-amber-400/60 bg-slate-900 px-4 py-3 text-left font-bold text-white hover:bg-amber-500/20 flex items-center justify-between cursor-pointer"
                >
                  <span>{p.playerName}</span>
                  <span className="text-xs font-bold text-amber-300">Take Shot</span>
                </button>
              ))}
          </div>
        </div>
      )}

      {/* PHASE 1: TAP TO REVEAL ROLE */}
      {session.phase === 'mafia_role_reveal' && (
        <div className="space-y-4">
          {!roleFlipped ? (
            <button
              type="button"
              onClick={() => {
                vibrateTap();
                setRoleFlipped(true);
              }}
              className="w-full min-h-[280px] rounded-2xl border-2 border-amber-400/60 bg-gradient-to-b from-slate-900 to-slate-950 p-6 flex flex-col items-center justify-center gap-4 text-center shadow-2xl active:scale-[0.99] transition-transform cursor-pointer"
            >
              <Eye className="h-14 w-14 text-amber-300" />
              <div className="space-y-1.5">
                <h3 className="font-display text-2xl font-extrabold text-white">
                  Tap to Reveal Secret Role
                </h3>
                <p className="text-sm text-slate-300">
                  Make sure nobody is peeking at your screen before tapping.
                </p>
              </div>
            </button>
          ) : (
            <div
              className={`rounded-2xl border-2 p-6 space-y-5 shadow-2xl ${rolePres.borderClass} bg-slate-950`}
            >
              <div className="flex flex-col items-center text-center space-y-3">
                <MafiaRoleArtwork role={myRole} theme={m.theme} className="h-24 w-24" />
                <div className="space-y-1">
                  <p className={`text-xs font-bold uppercase tracking-wider ${rolePres.badgeTextClass}`}>
                    {rolePres.teamLabel}
                  </p>
                  <h3 className="font-display text-3xl font-black text-white">
                    {rolePres.name}
                  </h3>
                </div>
                <p className="text-sm text-slate-200 leading-relaxed">{rolePres.objective}</p>
              </div>

              {myRole === 'mafia' && (
                <div className="rounded-xl border border-rose-500/40 bg-rose-950/40 p-4 space-y-1.5">
                  <p className="text-xs font-bold text-rose-300 flex items-center gap-1.5">
                    <Users className="h-4 w-4" />
                    Fellow {f.evilPlural} Teammates
                  </p>
                  {m.myTeammates.length === 0 ? (
                    <p className="text-sm font-medium text-white">
                      You are operating as a lone {f.evilSingular}.
                    </p>
                  ) : (
                    <p className="text-sm font-bold text-white">
                      {m.myTeammates.map((t) => t.playerName).join(', ')}
                    </p>
                  )}
                </div>
              )}

              {m.myRoleReady ? (
                <div className="min-h-[52px] rounded-xl border border-emerald-500/40 bg-emerald-950/40 px-4 py-3 flex items-center justify-center gap-2 text-sm font-bold text-emerald-300">
                  <CheckCircle2 className="h-5 w-5" />
                  Ready ({m.readyCount} / {m.totalPlayers} Players Ready)
                </div>
              ) : (
                <button
                  type="button"
                  onClick={() => {
                    vibrateTap();
                    onReady();
                  }}
                  className="min-h-[52px] w-full rounded-xl bg-emerald-500 px-5 py-3.5 text-base font-extrabold text-slate-950 hover:bg-emerald-400 active:scale-[0.99] transition-all cursor-pointer"
                >
                  I&rsquo;m Ready — Hide &amp; Start Night
                </button>
              )}
            </div>
          )}
        </div>
      )}

      {/* PHASE 2: NIGHT PHASE */}
      {isNight && (
        <div className="space-y-4">
          {!m.myAlive ? (
            <div className="rounded-2xl border border-slate-800 bg-slate-950/95 p-6 text-center space-y-3">
              <Skull className="mx-auto h-12 w-12 text-rose-400" />
              <h3 className="font-display text-xl font-bold text-white">
                You Are a Ghost / Spectator
              </h3>
              <p className="text-sm text-slate-400">
                Keep quiet during Night &amp; Day phases while watching the rest of the match unfold.
              </p>
            </div>
          ) : isMyMafiaTurn ? (
            <div className="rounded-2xl border-2 border-rose-500/60 bg-[#14070D] p-5 space-y-4">
              <div className="space-y-1">
                <p className="text-xs font-bold uppercase tracking-wider text-rose-300">
                  {f.evilPlural} Night Strike
                </p>
                <h3 className="font-display text-xl font-bold text-white">
                  Choose a Victim Together
                </h3>
                <p className="text-xs text-slate-300">
                  Tap any living target to broadcast your choice to teammates, then Confirm when aligned.
                </p>
              </div>

              {(() => {
                const mafiaIds = new Set([
                  playerId,
                  ...m.myTeammates.map((t) => t.playerId),
                ]);
                const myCurrentSel = m.mafiaTeamSelections?.[playerId] || null;
                const amConfirmed = m.mafiaTeamConfirmedIds.includes(playerId);

                return (
                  <>
                    <div className="space-y-2">
                      {livingPlayers
                        .filter((p) => !mafiaIds.has(p.playerId))
                        .map((target) => {
                          const selectedByNames: string[] = [];
                          if (m.mafiaTeamSelections) {
                            for (const [mid, tid] of Object.entries(m.mafiaTeamSelections)) {
                              if (tid === target.playerId) {
                                const mp = m.players.find((x) => x.playerId === mid);
                                if (mp) selectedByNames.push(mp.playerName);
                              }
                            }
                          }
                          const isMine = myCurrentSel === target.playerId;

                          return (
                            <button
                              key={target.playerId}
                              type="button"
                              onClick={() => {
                                vibrateTap();
                                onNightAction({
                                  actionType: 'mafia_select',
                                  targetPlayerId: target.playerId,
                                });
                              }}
                              className={`min-h-[50px] w-full rounded-xl border-2 px-4 py-3 flex items-center justify-between gap-2 text-left transition-colors cursor-pointer ${
                                isMine
                                  ? 'border-rose-400 bg-rose-600/30 text-white'
                                  : 'border-slate-800 bg-slate-900/90 text-slate-200 hover:border-rose-500/50'
                              }`}
                            >
                              <span className="font-bold text-sm">{target.playerName}</span>
                              {selectedByNames.length > 0 && (
                                <span className="text-xs font-semibold text-rose-200">
                                  Picked by {selectedByNames.join(', ')}
                                </span>
                              )}
                            </button>
                          );
                        })}
                    </div>

                    <button
                      type="button"
                      disabled={!myCurrentSel || amConfirmed}
                      onClick={() => {
                        vibrateTap();
                        onNightAction({
                          actionType: 'mafia_confirm',
                          targetPlayerId: myCurrentSel || undefined,
                        });
                      }}
                      className="min-h-[52px] w-full rounded-xl bg-rose-600 px-5 py-3 text-base font-extrabold text-white hover:bg-rose-500 disabled:opacity-45 transition-colors cursor-pointer"
                    >
                      {amConfirmed
                        ? 'Target Confirmed — Waiting for Allies'
                        : 'Confirm Unified Target'}
                    </button>
                  </>
                );
              })()}
            </div>
          ) : isMyDoctorTurn ? (
            <div className="rounded-2xl border-2 border-emerald-500/60 bg-[#051B14] p-5 space-y-4">
              <div className="space-y-1">
                <p className="text-xs font-bold uppercase tracking-wider text-emerald-300 flex items-center gap-1.5">
                  <Shield className="h-4 w-4" />
                  {f.doctorName} Protection
                </p>
                <h3 className="font-display text-xl font-bold text-white">
                  Choose One Player to Protect
                </h3>
                <p className="text-xs text-slate-300">
                  {!m.settings.doctorCanSelfHeal ? 'Self-heal is disabled. ' : ''}
                  {m.settings.doctorNoConsecutiveRepeat && m.myLastDoctorTargetId
                    ? 'Cannot protect the same person two nights in a row.'
                    : ''}
                </p>
              </div>

              <div className="space-y-2">
                {livingPlayers.map((target) => {
                  const blockedSelf =
                    !m.settings.doctorCanSelfHeal && target.playerId === playerId;
                  const blockedRepeat =
                    m.settings.doctorNoConsecutiveRepeat &&
                    m.myLastDoctorTargetId === target.playerId;
                  const disabled = blockedSelf || blockedRepeat;

                  return (
                    <button
                      key={target.playerId}
                      type="button"
                      disabled={disabled}
                      onClick={() => {
                        vibrateTap();
                        onNightAction({
                          actionType: 'doctor_protect',
                          targetPlayerId: target.playerId,
                        });
                      }}
                      className="min-h-[50px] w-full rounded-xl border border-emerald-500/40 bg-slate-900/95 px-4 py-3 flex items-center justify-between text-left font-bold text-white hover:bg-emerald-500/20 disabled:opacity-35 disabled:cursor-not-allowed cursor-pointer"
                    >
                      <span>
                        {target.playerName}
                        {target.playerId === playerId ? ' (You)' : ''}
                      </span>
                      <span className="text-xs text-emerald-300">
                        {blockedSelf
                          ? 'No Self-Heal'
                          : blockedRepeat
                            ? 'Protected Last Night'
                            : 'Protect'}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>
          ) : isMyDetectiveTurn ? (
            <div className="rounded-2xl border-2 border-sky-500/60 bg-[#061829] p-5 space-y-4">
              <div className="space-y-1">
                <p className="text-xs font-bold uppercase tracking-wider text-sky-300 flex items-center gap-1.5">
                  <Search className="h-4 w-4" />
                  {f.detectiveName} Investigation
                </p>
                <h3 className="font-display text-xl font-bold text-white">
                  {m.myDetectiveResult ? 'Investigation Result' : 'Select a Suspect to Investigate'}
                </h3>
              </div>

              {m.myDetectiveResult ? (
                <div className="space-y-4">
                  <div
                    className={`rounded-xl border-2 p-5 text-center space-y-2 ${
                      m.myDetectiveResult.verdict === 'mafia'
                        ? 'border-rose-400 bg-rose-950/60'
                        : 'border-emerald-400 bg-emerald-950/60'
                    }`}
                  >
                    <p className="text-sm font-semibold text-slate-200">
                      {m.myDetectiveResult.targetName} is:
                    </p>
                    <p
                      className={`font-display text-2xl font-black uppercase ${
                        m.myDetectiveResult.verdict === 'mafia'
                          ? 'text-rose-300'
                          : 'text-emerald-300'
                      }`}
                    >
                      {m.myDetectiveResult.verdict === 'mafia'
                        ? `${f.evilSingular.toUpperCase()}!`
                        : `INNOCENT / ${f.goodTeam.toUpperCase()}`}
                    </p>
                  </div>

                  <button
                    type="button"
                    onClick={() => {
                      vibrateTap();
                      onNightAction({ actionType: 'detective_done' });
                    }}
                    className="min-h-[50px] w-full rounded-xl bg-sky-400 px-5 py-3 text-base font-extrabold text-slate-950 hover:bg-sky-300 cursor-pointer"
                  >
                    Close Eyes &amp; Continue
                  </button>
                </div>
              ) : (
                <div className="space-y-2">
                  {livingPlayers
                    .filter((p) => p.playerId !== playerId)
                    .map((target) => (
                      <button
                        key={target.playerId}
                        type="button"
                        onClick={() => {
                          vibrateTap();
                          onNightAction({
                            actionType: 'detective_inspect',
                            targetPlayerId: target.playerId,
                          });
                        }}
                        className="min-h-[50px] w-full rounded-xl border border-sky-500/40 bg-slate-900/95 px-4 py-3 flex items-center justify-between text-left font-bold text-white hover:bg-sky-500/20 cursor-pointer"
                      >
                        <span>{target.playerName}</span>
                        <span className="text-xs text-sky-300">Investigate</span>
                      </button>
                    ))}
                </div>
              )}

              {m.myDetectiveHistory.length > 0 && (
                <div className="border-t border-sky-500/20 pt-3 space-y-1.5">
                  <p className="text-xs font-semibold text-slate-400">Your Case Notes</p>
                  {m.myDetectiveHistory.map((h, i) => (
                    <div key={i} className="flex items-center justify-between text-xs">
                      <span className="text-slate-300">
                        Night {h.round}: {h.targetName}
                      </span>
                      <span
                        className={`font-bold ${
                          h.verdict === 'mafia' ? 'text-rose-300' : 'text-emerald-300'
                        }`}
                      >
                        {h.verdict === 'mafia' ? f.evilSingular : 'Innocent'}
                      </span>
                    </div>
                  ))}
                </div>
              )}
            </div>
          ) : isMyVigilanteTurn ? (
            <div className="rounded-2xl border-2 border-amber-500/60 bg-[#1B1206] p-5 space-y-4">
              <div className="space-y-1">
                <p className="text-xs font-bold uppercase tracking-wider text-amber-300 flex items-center gap-1.5">
                  <Crosshair className="h-4 w-4" />
                  {f.vigilanteName} One-Time Shot
                </p>
                <h3 className="font-display text-xl font-bold text-white">
                  Fire Tonight or Hold Fire?
                </h3>
                <p className="text-xs text-slate-300">
                  You get only one shot for the entire match. Hold fire if unsure!
                </p>
              </div>

              <div className="space-y-2">
                {livingPlayers
                  .filter((p) => p.playerId !== playerId)
                  .map((target) => (
                    <button
                      key={target.playerId}
                      type="button"
                      onClick={() => {
                        vibrateTap();
                        onNightAction({
                          actionType: 'vigilante_shot',
                          targetPlayerId: target.playerId,
                        });
                      }}
                      className="min-h-[50px] w-full rounded-xl border border-amber-500/40 bg-slate-900/95 px-4 py-3 flex items-center justify-between text-left font-bold text-white hover:bg-amber-500/20 cursor-pointer"
                    >
                      <span>{target.playerName}</span>
                      <span className="text-xs text-amber-300">Fire Shot</span>
                    </button>
                  ))}
              </div>

              <button
                type="button"
                onClick={() => {
                  vibrateTap();
                  onNightAction({ actionType: 'vigilante_shot', holdFire: true });
                }}
                className="min-h-[48px] w-full rounded-xl border border-slate-700 bg-slate-900 px-4 py-3 text-sm font-bold text-slate-200 hover:bg-slate-800 cursor-pointer"
              >
                Hold Fire Tonight
              </button>
            </div>
          ) : (
            <div className="rounded-2xl border border-sky-500/20 bg-[#050814] p-8 flex flex-col items-center text-center space-y-4">
              <MafiaNightSleepGraphic theme={m.theme} className="h-24 w-24" />
              <div className="space-y-1.5">
                <h3 className="font-display text-2xl font-bold text-white">Eyes Closed</h3>
                <p className="text-sm text-slate-400">
                  Keep your eyes closed and head down. Your phone will light up if your role is called.
                </p>
              </div>
            </div>
          )}
        </div>
      )}

      {/* PHASE 3A: MORNING ANNOUNCEMENT */}
      {session.phase === 'mafia_day_morning' && m.morningSummary && (
        <div className="rounded-2xl border border-amber-500/35 bg-slate-950 p-6 space-y-4 text-center">
          <Sun className="mx-auto h-10 w-10 text-amber-400" />
          <h3 className="font-display text-2xl font-extrabold text-white">
            {m.morningSummary.headline}
          </h3>
          <p className="text-sm text-slate-300">{m.morningSummary.detail}</p>
          {!m.myAlive && !isPendingHunterRevenge && (
            <div className="rounded-xl border border-rose-500/30 bg-rose-950/30 p-3 text-xs font-semibold text-rose-200">
              You have been eliminated and are now a Ghost / Spectator.
            </div>
          )}
        </div>
      )}

      {/* PHASE 3B: DAY DISCUSSION */}
      {session.phase === 'mafia_day_discussion' && (
        <div className="rounded-2xl border border-amber-500/35 bg-slate-950 p-5 space-y-4">
          <div className="space-y-1">
            <h3 className="font-display text-xl font-bold text-white">Day Discussion</h3>
            <p className="text-sm text-slate-300">
              Debate suspects aloud! Voting starts when the timer ends or when{' '}
              <span className="font-bold text-amber-300 tabular-nums">
                {m.skipMajorityNeeded}
              </span>{' '}
              living players vote to skip.
            </p>
          </div>

          {m.myAlive ? (
            <button
              type="button"
              onClick={() => {
                vibrateTap();
                onSkipToVote();
              }}
              className={`min-h-[52px] w-full rounded-xl border-2 px-4 py-3 flex items-center justify-center gap-2 text-sm font-extrabold transition-colors cursor-pointer ${
                m.mySkippedToVote
                  ? 'border-emerald-400 bg-emerald-500/20 text-emerald-200'
                  : 'border-amber-400 bg-amber-400 text-slate-950 hover:bg-amber-300'
              }`}
            >
              <FastForward className="h-4 w-4" />
              {m.mySkippedToVote
                ? `Voted to Skip to Ballot (${m.skipVotesCount} / ${m.skipMajorityNeeded})`
                : `Ready to Vote / Skip Debate (${m.skipVotesCount} / ${m.skipMajorityNeeded})`}
            </button>
          ) : (
            <div className="rounded-xl border border-slate-800 bg-slate-900 p-4 text-center text-xs text-slate-400">
              Ghosts cannot vote or speak during Day Discussion.
            </div>
          )}

          {myRole === 'detective' && m.myDetectiveHistory.length > 0 && (
            <div className="rounded-xl border border-sky-500/30 bg-sky-950/30 p-3.5 space-y-1.5">
              <p className="text-xs font-bold text-sky-300">Your Private Detective Notes</p>
              {m.myDetectiveHistory.map((h, i) => (
                <div key={i} className="flex items-center justify-between text-xs">
                  <span className="text-slate-200">
                    Night {h.round}: {h.targetName}
                  </span>
                  <span
                    className={`font-bold ${
                      h.verdict === 'mafia' ? 'text-rose-300' : 'text-emerald-300'
                    }`}
                  >
                    {h.verdict === 'mafia' ? f.evilSingular : 'Innocent'}
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* PHASE 3C: DAY VOTING */}
      {session.phase === 'mafia_day_voting' && (
        <div className="rounded-2xl border-2 border-rose-500/50 bg-slate-950 p-5 space-y-4">
          <div className="flex items-center justify-between gap-2">
            <div>
              <p className="text-xs font-bold uppercase tracking-wider text-rose-300 flex items-center gap-1.5">
                <Vote className="h-4 w-4" />
                {m.votingStage === 'runoff' ? 'Tie Runoff Ballot' : 'Secret Elimination Ballot'}
              </p>
              <h3 className="font-display text-xl font-bold text-white">
                {m.myAlive ? 'Cast Your Vote' : 'Voting in Progress'}
              </h3>
            </div>
            <span className="font-mono-num text-sm font-bold text-amber-300 tabular-nums">
              {m.votesCastCount} / {m.livingCount}
            </span>
          </div>

          {m.myAlive ? (
            <div className="space-y-2.5">
              {livingPlayers
                .filter(
                  (p) =>
                    m.votingStage !== 'runoff' ||
                    m.runoffCandidateIds.length === 0 ||
                    m.runoffCandidateIds.includes(p.playerId)
                )
                .map((candidate) => {
                  const chosen = m.myVoteTargetId === candidate.playerId;
                  return (
                    <button
                      key={candidate.playerId}
                      type="button"
                      onClick={() => {
                        vibrateTap();
                        onCastVote(candidate.playerId);
                      }}
                      className={`min-h-[52px] w-full rounded-xl border-2 px-4 py-3 flex items-center justify-between text-left transition-colors cursor-pointer ${
                        chosen
                          ? 'border-rose-400 bg-rose-600/30 text-white'
                          : 'border-slate-800 bg-slate-900 text-slate-100 hover:border-rose-500/50'
                      }`}
                    >
                      <span className="font-bold text-base">
                        {candidate.playerName}
                        {candidate.playerId === playerId ? ' (You)' : ''}
                      </span>
                      <span className="text-xs font-bold text-rose-300">
                        {chosen ? 'Selected' : 'Vote Out'}
                      </span>
                    </button>
                  );
                })}

              {m.votingStage !== 'runoff' && (
                <button
                  type="button"
                  onClick={() => {
                    vibrateTap();
                    onCastVote('abstain');
                  }}
                  className={`min-h-[48px] w-full rounded-xl border px-4 py-3 text-sm font-bold transition-colors cursor-pointer ${
                    m.myVoteTargetId === 'abstain'
                      ? 'border-amber-400 bg-amber-400/20 text-amber-200'
                      : 'border-slate-700 bg-slate-900 text-slate-300 hover:bg-slate-800'
                  }`}
                >
                  {m.myVoteTargetId === 'abstain'
                    ? 'Abstaining / Skipping Vote'
                    : 'Abstain / Skip Vote'}
                </button>
              )}
            </div>
          ) : (
            <div className="rounded-xl border border-slate-800 bg-slate-900 p-4 text-center text-xs text-slate-400">
              Eliminated players are Ghost spectators and do not cast ballots.
            </div>
          )}
        </div>
      )}

      {/* PHASE 4: VOTE REVEAL */}
      {session.phase === 'mafia_vote_reveal' && (
        <div className="rounded-2xl border border-rose-500/40 bg-slate-950 p-5 space-y-4">
          <div className="space-y-1">
            <p className="text-xs font-bold text-rose-300">Public Vote Breakdown</p>
            <h3 className="font-display text-xl font-extrabold text-white">
              {m.voteOutcomeSummary?.eliminatedPlayerName
                ? `${m.voteOutcomeSummary.eliminatedPlayerName} Was Eliminated`
                : 'No One Eliminated'}
            </h3>
            {m.voteOutcomeSummary?.message && (
              <p className="text-sm text-slate-300">{m.voteOutcomeSummary.message}</p>
            )}
          </div>

          <div className="space-y-1.5 max-h-60 overflow-y-auto pr-1">
            {(m.voteBreakdown || []).map((entry) => (
              <div
                key={entry.voterId}
                className="flex items-center justify-between rounded-lg border border-slate-800 bg-slate-900 px-3 py-2 text-xs"
              >
                <span className="font-semibold text-slate-200">{entry.voterName}</span>
                <span className="text-slate-500">→</span>
                <span className={entry.targetId ? 'font-bold text-rose-300' : 'text-slate-400'}>
                  {entry.targetName}
                </span>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* GAME OVER SUMMARY ON PHONE */}
      {session.phase === 'game_over' && (
        <div className="rounded-2xl border border-amber-400/50 bg-slate-950 p-5 space-y-4">
          <div className="text-center space-y-1.5">
            <Sparkles className="mx-auto h-9 w-9 text-amber-400" />
            <h3 className="font-display text-2xl font-black text-white">
              {m.winnerHeadline || 'Match Complete!'}
            </h3>
            <p className="text-xs text-slate-400">
              All secret identities have been revealed.
            </p>
          </div>

          <div className="space-y-2">
            {m.players.map((p) => {
              const pres = p.revealedRole
                ? getMafiaRolePresentation(p.revealedRole, m.theme)
                : null;
              return (
                <div
                  key={p.playerId}
                  className="flex items-center justify-between rounded-xl border border-slate-800 bg-slate-900 px-3.5 py-2.5 text-sm"
                >
                  <div className="flex items-center gap-2.5 min-w-0">
                    {p.revealedRole && (
                      <MafiaRoleArtwork
                        role={p.revealedRole}
                        theme={m.theme}
                        className="h-8 w-8 shrink-0"
                      />
                    )}
                    <span className="font-semibold text-white truncate">
                      {p.playerName}
                      {p.playerId === playerId ? ' (You)' : ''}
                    </span>
                  </div>
                  <span className={`text-xs font-bold shrink-0 ${pres?.badgeTextClass || 'text-slate-300'}`}>
                    {pres?.name || 'Town'}
                  </span>
                </div>
              );
            })}
          </div>
        </div>
      )}

      <div className="flex justify-center pt-1">
        <button
          type="button"
          onClick={onLeaveSession}
          className="min-h-[44px] flex items-center gap-2 rounded-lg border border-slate-800 px-4 py-2 text-xs font-medium text-slate-400 hover:bg-slate-900 hover:text-white transition-colors cursor-pointer"
        >
          <LogOut className="h-3.5 w-3.5" />
          Leave Game Room
        </button>
      </div>
    </div>
  );
};
