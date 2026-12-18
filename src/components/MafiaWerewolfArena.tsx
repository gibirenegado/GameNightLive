import React, { useEffect, useRef, useState } from 'react';
import {
  CheckCircle2,
  Clock,
  Eye,
  EyeOff,
  Gavel,
  Moon,
  Pause,
  Play,
  RotateCcw,
  Shield,
  Skull,
  SlidersHorizontal,
  Sparkles,
  Sun,
  Users,
  Volume2,
  VolumeX,
  Vote,
} from 'lucide-react';
import type { LiveSessionState, MafiaSettings } from '../types';
import { getMafiaFactionNames, getMafiaRolePresentation } from '../utils/mafia';
import { soundEngine } from '../utils/sound';
import { CountdownBadge } from './CountdownBadge';
import { MafiaRoleArtwork } from './MafiaRoleArtwork';

interface MafiaWerewolfArenaProps {
  session: LiveSessionState;
  isHost: boolean;
  isProjector?: boolean;
  onStartNight?: () => void;
  onAdvanceNightStage?: () => void;
  onStartDiscussion?: () => void;
  onStartVoting?: () => void;
  onCloseVoting?: () => void;
  onUpdateSettings?: (settings: Partial<MafiaSettings>) => void;
  onAdjustTimer?: (action: 'pause' | 'resume' | 'add_sec', deltaSec?: number) => void;
  onPlayAgain?: () => void;
  onEndGame?: () => void;
}

export const MafiaWerewolfArena: React.FC<MafiaWerewolfArenaProps> = ({
  session,
  isHost,
  isProjector = false,
  onStartNight,
  onAdvanceNightStage,
  onStartDiscussion,
  onStartVoting,
  onCloseVoting,
  onUpdateSettings,
  onAdjustTimer,
  onPlayAgain,
  onEndGame,
}) => {
  const m = session.mafiaWerewolf;
  const [voiceMuted, setVoiceMuted] = useState(isProjector);
  const [showModeratorKey, setShowModeratorKey] = useState(false);
  const [showTimerSettings, setShowTimerSettings] = useState(false);
  const lastSpokenNonce = useRef<number>(0);

  useEffect(() => {
    if (!m?.narration || voiceMuted) return;
    if (!m.settings.voiceModeratorEnabled) return;
    if (m.narration.nonce > lastSpokenNonce.current) {
      lastSpokenNonce.current = m.narration.nonce;
      soundEngine.speakMafiaNarration(m.narration.text, m.theme, {
        delayMs: m.narration.cueDelayMs ?? 80,
        rate: m.settings.voiceRate,
        dedupeKey: `${session.pin}:${m.narration.nonce}`,
      });
    }
  }, [
    m?.narration?.nonce,
    m?.narration?.text,
    m?.narration?.cueDelayMs,
    m?.settings.voiceModeratorEnabled,
    m?.settings.voiceRate,
    m?.theme,
    session.pin,
    voiceMuted,
  ]);

  if (!m) return null;

  const f = getMafiaFactionNames(m.theme);
  const isNight = session.phase === 'mafia_night';
  const backdropUrl =
    m.theme === 'werewolf'
      ? '/src/assets/images/werewolf_moonlit_village_1797420240632.jpg'
      : '/src/assets/images/mafia_noir_manor_1797420240649.jpg';

  const nightStageLabel = (() => {
    switch (m.nightStage) {
      case 'sleep':
        return 'Everyone Close Your Eyes';
      case 'mafia_turn':
        return `${f.evilPlural} Choosing Target`;
      case 'doctor_turn':
        return `${f.doctorName} Choosing Protection`;
      case 'detective_turn':
        return `${f.detectiveName} Investigating`;
      case 'vigilante_turn':
        return `${f.vigilanteName} Taking Aim`;
      case 'resolution':
        return 'Resolving Night Events';
      default:
        return 'Night Phase';
    }
  })();

  const phaseTitle = (() => {
    switch (session.phase) {
      case 'mafia_role_reveal':
        return 'Secret Role Deal';
      case 'mafia_night':
        return `Night ${m.roundNumber} · ${nightStageLabel}`;
      case 'mafia_day_morning':
        return `Morning ${m.roundNumber}`;
      case 'mafia_day_discussion':
        return `Day ${m.roundNumber} · Discussion`;
      case 'mafia_day_voting':
        return m.votingStage === 'runoff'
          ? `Day ${m.roundNumber} · Tie Runoff Vote`
          : `Day ${m.roundNumber} · Elimination Ballot`;
      case 'mafia_vote_reveal':
        return `Day ${m.roundNumber} · Public Vote Breakdown`;
      default:
        return `${f.evilSingular} & ${f.goodTeam}`;
    }
  })();

  const livingPlayers = m.players.filter((p) => p.alive);
  const eliminatedPlayers = m.players.filter((p) => !p.alive);

  return (
    <div className="relative overflow-hidden rounded-2xl border border-slate-800/90 bg-[#080B18] shadow-2xl">
      {/* Thematic Atmospheric Backdrop */}
      <div className="pointer-events-none absolute inset-0">
        <img
          src={backdropUrl}
          alt={m.theme === 'werewolf' ? 'Moonlit village square' : 'Midnight noir manor study'}
          referrerPolicy="no-referrer"
          className={`h-full w-full object-cover transition-opacity duration-500 ${
            isNight ? 'opacity-30' : 'opacity-20'
          }`}
        />
        <div
          className={`absolute inset-0 ${
            isNight
              ? 'bg-gradient-to-b from-[#060916]/90 via-[#090F26]/85 to-[#050712]/95'
              : 'bg-gradient-to-b from-[#170C0E]/85 via-[#0E1324]/88 to-[#070A16]/95'
          }`}
        />
      </div>

      <div className={`relative z-10 ${isProjector ? 'p-5 space-y-4' : 'p-6 sm:p-8 space-y-6'}`}>
        {/* Top Stage Header */}
        <div className="flex flex-wrap items-center justify-between gap-4 border-b border-white/10 pb-4">
          <div className="space-y-1">
            <div className="flex items-center gap-2 text-xs font-semibold text-slate-300">
              {isNight ? (
                <Moon className="h-4 w-4 text-sky-400" />
              ) : (
                <Sun className="h-4 w-4 text-amber-400" />
              )}
              <span>{m.theme === 'werewolf' ? 'Werewolf Mode' : 'Mafia Noir Mode'}</span>
              <span aria-hidden="true">·</span>
              <span className="tabular-nums">
                {livingPlayers.length} Alive / {m.players.length} Players
              </span>
              {isHost && m.livingMafiaCount !== null && (
                <>
                  <span aria-hidden="true">·</span>
                  <span className="text-rose-300 tabular-nums">
                    {m.livingMafiaCount} {f.evilPlural} Remaining
                  </span>
                </>
              )}
            </div>
            <h2 className="font-display text-2xl sm:text-3xl font-extrabold text-white tracking-tight">
              {phaseTitle}
            </h2>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {(m.timerEndsAt || m.timerPaused) && (
              <div className="flex items-center gap-1.5">
                <CountdownBadge
                  timerEndsAt={m.timerEndsAt}
                  pausedSecondsLeft={m.timerPausedRemainingSec ?? null}
                />
                {isHost && onAdjustTimer && (
                  <div className="flex items-center gap-1">
                    <button
                      type="button"
                      onClick={() => onAdjustTimer(m.timerPaused ? 'resume' : 'pause')}
                      className="rounded-lg border border-slate-700 bg-slate-900/90 p-2 text-slate-200 hover:bg-slate-800 cursor-pointer"
                      title={m.timerPaused ? 'Resume Timer' : 'Pause Timer'}
                      aria-label={m.timerPaused ? 'Resume Timer' : 'Pause Timer'}
                    >
                      {m.timerPaused ? (
                        <Play className="h-3.5 w-3.5 text-emerald-400" />
                      ) : (
                        <Pause className="h-3.5 w-3.5 text-amber-300" />
                      )}
                    </button>
                    <button
                      type="button"
                      onClick={() => onAdjustTimer('add_sec', -15)}
                      className="rounded-lg border border-slate-700 bg-slate-900/90 px-2.5 py-2 font-mono-num text-xs font-bold text-slate-200 hover:bg-slate-800 cursor-pointer"
                      title="Subtract 15 seconds"
                    >
                      -15s
                    </button>
                    <button
                      type="button"
                      onClick={() => onAdjustTimer('add_sec', 30)}
                      className="rounded-lg border border-slate-700 bg-slate-900/90 px-2.5 py-2 font-mono-num text-xs font-bold text-amber-300 hover:bg-slate-800 cursor-pointer"
                      title="Add 30 seconds"
                    >
                      +30s
                    </button>
                  </div>
                )}
              </div>
            )}

            {isHost && onUpdateSettings && (
              <button
                type="button"
                onClick={() => setShowTimerSettings((prev) => !prev)}
                className={`flex items-center gap-1.5 rounded-lg border px-3 py-2 text-xs font-semibold transition-colors whitespace-nowrap cursor-pointer ${
                  showTimerSettings
                    ? 'border-sky-400/60 bg-sky-500/20 text-sky-200'
                    : 'border-slate-700 bg-slate-900/90 text-slate-200 hover:bg-slate-800'
                }`}
              >
                <SlidersHorizontal className="h-3.5 w-3.5 text-sky-300" />
                Timers
              </button>
            )}

            <button
              type="button"
              onClick={() => {
                const next = !voiceMuted;
                setVoiceMuted(next);
                if (next) {
                  soundEngine.stopSpeech();
                } else if (m.narration) {
                  soundEngine.speakMafiaNarration(m.narration.text, m.theme, {
                    delayMs: 80,
                    rate: m.settings.voiceRate,
                    force: true,
                  });
                }
              }}
              className={`flex items-center gap-1.5 rounded-lg border px-3 py-2 text-xs font-semibold transition-colors whitespace-nowrap cursor-pointer ${
                !voiceMuted
                  ? 'border-amber-400/50 bg-amber-400/15 text-amber-200'
                  : 'border-slate-700 bg-slate-900/90 text-slate-300 hover:bg-slate-800'
              }`}
            >
              {voiceMuted ? (
                <VolumeX className="h-4 w-4 text-rose-400" />
              ) : (
                <Volume2 className="h-4 w-4 text-amber-300" />
              )}
              {voiceMuted ? 'Voice Muted' : 'AI Voice On'}
            </button>

            {m.narration && !voiceMuted && (
              <button
                type="button"
                onClick={() =>
                  soundEngine.speakMafiaNarration(m.narration!.text, m.theme, {
                    delayMs: 80,
                    rate: m.settings.voiceRate,
                    force: true,
                  })
                }
                className="flex items-center gap-1.5 rounded-lg border border-slate-700 bg-slate-900/90 px-3 py-2 text-xs font-semibold text-slate-200 hover:bg-slate-800 whitespace-nowrap cursor-pointer"
                title="Replay AI Moderator Line"
              >
                <RotateCcw className="h-3.5 w-3.5" />
                Replay Line
              </button>
            )}

            {isHost && onEndGame && (
              <button
                type="button"
                onClick={onEndGame}
                className="rounded-lg border border-rose-500/40 bg-rose-950/60 px-3.5 py-2 text-xs font-semibold text-rose-200 hover:bg-rose-900/70 whitespace-nowrap cursor-pointer"
              >
                End Match
              </button>
            )}
          </div>
        </div>

        {/* Host Live Phase Timers & Voice Speed Panel */}
        {isHost && showTimerSettings && onUpdateSettings && (
          <div className="rounded-xl border border-sky-500/35 bg-slate-950/95 p-4 sm:p-5 space-y-3 shadow-xl">
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-800 pb-2.5">
              <div className="flex items-center gap-2">
                <Clock className="h-4 w-4 text-sky-400" />
                <h3 className="font-display text-sm font-bold text-white">
                  Adjust Phase Timers &amp; Voice Pace
                </h3>
              </div>
              <span className="text-[11px] text-slate-400">
                Updates apply immediately to the active phase &amp; upcoming rounds
              </span>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3">
              <label className="space-y-1 text-[11px] text-slate-300">
                <span>Night Fall (Close Eyes)</span>
                <select
                  value={m.settings.nightSleepSec}
                  onChange={(e) =>
                    onUpdateSettings({ nightSleepSec: Number(e.target.value) })
                  }
                  className="w-full rounded-lg border border-slate-700 bg-slate-900 px-2.5 py-1.5 text-xs font-semibold text-white"
                >
                  {[4, 6, 7, 9, 12, 15].map((s) => (
                    <option key={s} value={s}>{s}s</option>
                  ))}
                </select>
              </label>

              <label className="space-y-1 text-[11px] text-slate-300">
                <span>Night Role Turn</span>
                <select
                  value={m.settings.nightActionTimeoutSec}
                  onChange={(e) =>
                    onUpdateSettings({ nightActionTimeoutSec: Number(e.target.value) })
                  }
                  className="w-full rounded-lg border border-slate-700 bg-slate-900 px-2.5 py-1.5 text-xs font-semibold text-white"
                >
                  {[10, 15, 20, 25, 30, 45, 60, 90].map((s) => (
                    <option key={s} value={s}>{s}s</option>
                  ))}
                </select>
              </label>

              <label className="space-y-1 text-[11px] text-slate-300">
                <span>Role Transition</span>
                <select
                  value={m.settings.nightTransitionSec}
                  onChange={(e) =>
                    onUpdateSettings({ nightTransitionSec: Number(e.target.value) })
                  }
                  className="w-full rounded-lg border border-slate-700 bg-slate-900 px-2.5 py-1.5 text-xs font-semibold text-white"
                >
                  {[2, 3, 4, 5, 7, 10].map((s) => (
                    <option key={s} value={s}>{s}s</option>
                  ))}
                </select>
              </label>

              <label className="space-y-1 text-[11px] text-slate-300">
                <span>Morning Reveal</span>
                <select
                  value={m.settings.morningRevealSec}
                  onChange={(e) =>
                    onUpdateSettings({ morningRevealSec: Number(e.target.value) })
                  }
                  className="w-full rounded-lg border border-slate-700 bg-slate-900 px-2.5 py-1.5 text-xs font-semibold text-white"
                >
                  {[5, 7, 9, 12, 15, 20].map((s) => (
                    <option key={s} value={s}>{s}s</option>
                  ))}
                </select>
              </label>

              <label className="space-y-1 text-[11px] text-slate-300">
                <span>Day Discussion</span>
                <select
                  value={m.settings.discussionTimerSec}
                  onChange={(e) =>
                    onUpdateSettings({ discussionTimerSec: Number(e.target.value) })
                  }
                  className="w-full rounded-lg border border-slate-700 bg-slate-900 px-2.5 py-1.5 text-xs font-semibold text-white"
                >
                  <option value={30}>30s</option>
                  <option value={60}>1 min</option>
                  <option value={90}>1m 30s</option>
                  <option value={120}>2 min</option>
                  <option value={180}>3 min</option>
                  <option value={240}>4 min</option>
                  <option value={300}>5 min</option>
                  <option value={420}>7 min</option>
                  <option value={600}>10 min</option>
                </select>
              </label>

              <label className="space-y-1 text-[11px] text-slate-300">
                <span>Day Voting</span>
                <select
                  value={m.settings.votingTimerSec}
                  onChange={(e) =>
                    onUpdateSettings({ votingTimerSec: Number(e.target.value) })
                  }
                  className="w-full rounded-lg border border-slate-700 bg-slate-900 px-2.5 py-1.5 text-xs font-semibold text-white"
                >
                  {[15, 20, 30, 45, 60, 90, 120].map((s) => (
                    <option key={s} value={s}>{s}s</option>
                  ))}
                </select>
              </label>

              <label className="space-y-1 text-[11px] text-slate-300">
                <span>Tie Runoff Vote</span>
                <select
                  value={m.settings.runoffTimerSec}
                  onChange={(e) =>
                    onUpdateSettings({ runoffTimerSec: Number(e.target.value) })
                  }
                  className="w-full rounded-lg border border-slate-700 bg-slate-900 px-2.5 py-1.5 text-xs font-semibold text-white"
                >
                  {[15, 20, 30, 45, 60, 90].map((s) => (
                    <option key={s} value={s}>{s}s</option>
                  ))}
                </select>
              </label>

              <label className="space-y-1 text-[11px] text-slate-300">
                <span>Vote Reveal Pause</span>
                <select
                  value={m.settings.voteRevealSec}
                  onChange={(e) =>
                    onUpdateSettings({ voteRevealSec: Number(e.target.value) })
                  }
                  className="w-full rounded-lg border border-slate-700 bg-slate-900 px-2.5 py-1.5 text-xs font-semibold text-white"
                >
                  {[5, 8, 10, 12, 15, 20].map((s) => (
                    <option key={s} value={s}>{s}s</option>
                  ))}
                </select>
              </label>

              <label className="space-y-1 text-[11px] text-slate-300">
                <span>AI Voice Speed</span>
                <select
                  value={m.settings.voiceRate}
                  onChange={(e) =>
                    onUpdateSettings({ voiceRate: Number(e.target.value) })
                  }
                  className="w-full rounded-lg border border-slate-700 bg-slate-900 px-2.5 py-1.5 text-xs font-semibold text-white"
                >
                  <option value={0.78}>Slow Dramatic (0.78x)</option>
                  <option value={0.9}>Normal Narrator (0.90x)</option>
                  <option value={1.05}>Brisk Pace (1.05x)</option>
                </select>
              </label>

              <label className="space-y-1 text-[11px] text-slate-300">
                <span>Server AI Script</span>
                <button
                  type="button"
                  onClick={() =>
                    onUpdateSettings({
                      voiceModeratorEnabled: !m.settings.voiceModeratorEnabled,
                    })
                  }
                  className={`w-full rounded-lg border px-2.5 py-1.5 text-xs font-semibold cursor-pointer ${
                    m.settings.voiceModeratorEnabled
                      ? 'border-emerald-500/50 bg-emerald-500/15 text-emerald-200'
                      : 'border-slate-700 bg-slate-900 text-slate-400'
                  }`}
                >
                  {m.settings.voiceModeratorEnabled ? 'Sync Enabled' : 'Disabled'}
                </button>
              </label>
            </div>
          </div>
        )}

        {/* AI Moderator Subtitle Banner */}
        {m.narration && (
          <div className="rounded-xl border border-amber-400/25 bg-slate-950/85 px-5 py-4 shadow-lg">
            <p className="text-xs font-semibold text-amber-300 mb-1">Moderator Script</p>
            <p className="text-base sm:text-xl font-medium text-white leading-relaxed">
              &ldquo;{m.narration.text}&rdquo;
            </p>
          </div>
        )}

        {/* PHASE 1: SECRET ROLE REVEAL */}
        {session.phase === 'mafia_role_reveal' && (
          <div className="space-y-5">
            <div className="rounded-xl border border-slate-700/80 bg-slate-900/80 p-5 flex flex-wrap items-center justify-between gap-4">
              <div className="space-y-1">
                <h3 className="font-display text-lg font-bold text-white">
                  Players Viewing Secret Roles
                </h3>
                <p className="text-sm text-slate-300">
                  Every player taps their phone card to reveal their secret role, then taps Ready.
                </p>
              </div>
              <div className="flex items-center gap-4">
                <span className="font-mono-num text-2xl font-extrabold text-amber-300 tabular-nums">
                  {m.readyCount} / {m.totalPlayers} Ready
                </span>
                {isHost && onStartNight && (
                  <button
                    type="button"
                    onClick={onStartNight}
                    className="rounded-xl bg-amber-400 px-5 py-2.5 text-sm font-bold text-slate-950 hover:bg-amber-300 transition-colors whitespace-nowrap cursor-pointer"
                  >
                    Begin Night 1
                  </button>
                )}
              </div>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-3">
              {m.players.map((p) => (
                <div
                  key={p.playerId}
                  className={`rounded-xl border px-4 py-3 flex items-center justify-between gap-2 ${
                    p.roleReady
                      ? 'border-emerald-500/40 bg-emerald-950/35'
                      : 'border-slate-800 bg-slate-900/80'
                  }`}
                >
                  <span className="font-semibold text-sm text-white truncate">{p.playerName}</span>
                  {p.roleReady ? (
                    <CheckCircle2 className="h-4 w-4 text-emerald-400 shrink-0" />
                  ) : (
                    <span className="text-xs text-slate-400 shrink-0">Viewing</span>
                  )}
                </div>
              ))}
            </div>
          </div>
        )}

        {/* PHASE 2: NIGHT SEQUENCE */}
        {session.phase === 'mafia_night' && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-stretch">
            <div className="lg:col-span-7 rounded-2xl border border-sky-500/25 bg-slate-950/85 p-6 flex flex-col justify-between space-y-5">
              <div className="flex items-center gap-4">
                <div className="flex h-16 w-16 items-center justify-center rounded-2xl border border-sky-400/30 bg-sky-950/50">
                  <Moon className="h-8 w-8 text-sky-300" />
                </div>
                <div className="space-y-1">
                  <p className="text-xs font-semibold text-sky-300">Night Sequence Step</p>
                  <h3 className="font-display text-2xl font-bold text-white">{nightStageLabel}</h3>
                  <p className="text-sm text-slate-300">
                    Keep your heads down unless your secret role is called on your phone.
                  </p>
                </div>
              </div>

              {/* Night Wake Order Steps */}
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
                {[
                  { id: 'mafia_turn', label: f.evilPlural },
                  ...(m.settings.enableDoctor ? [{ id: 'doctor_turn', label: f.doctorName }] : []),
                  ...(m.settings.enableDetective
                    ? [{ id: 'detective_turn', label: f.detectiveName }]
                    : []),
                  ...(m.settings.enableVigilante && m.settings.vigilanteMode === 'night_shot'
                    ? [{ id: 'vigilante_turn', label: f.vigilanteName }]
                    : []),
                ].map((step) => {
                  const active = m.nightStage === step.id;
                  return (
                    <div
                      key={step.id}
                      className={`rounded-lg border px-3 py-2.5 text-center text-xs font-semibold transition-colors ${
                        active
                          ? 'border-sky-400 bg-sky-500/20 text-white'
                          : 'border-slate-800 bg-slate-900/70 text-slate-400'
                      }`}
                    >
                      {step.label}
                    </div>
                  );
                })}
              </div>

              {isHost && onAdvanceNightStage && (
                <div className="pt-2 flex justify-end">
                  <button
                    type="button"
                    onClick={onAdvanceNightStage}
                    className="rounded-lg border border-sky-400/40 bg-sky-500/15 px-4 py-2 text-xs font-bold text-sky-200 hover:bg-sky-500/25 cursor-pointer"
                  >
                    Advance Night Step Now
                  </button>
                </div>
              )}
            </div>

            <div className="lg:col-span-5 rounded-2xl border border-slate-800 bg-slate-950/80 p-5 space-y-3">
              <div className="flex items-center justify-between">
                <h4 className="font-display text-base font-bold text-white flex items-center gap-2">
                  <Users className="h-4 w-4 text-slate-400" />
                  Town Status
                </h4>
                <span className="text-xs text-slate-400 tabular-nums">
                  {livingPlayers.length} Alive · {eliminatedPlayers.length} Fallen
                </span>
              </div>
              <div className="grid grid-cols-2 gap-2 max-h-60 overflow-y-auto pr-1">
                {m.players.map((p) => (
                  <div
                    key={p.playerId}
                    className={`rounded-lg border px-3 py-2 text-xs font-semibold truncate ${
                      p.alive
                        ? 'border-slate-800 bg-slate-900 text-slate-200'
                        : 'border-rose-900/50 bg-rose-950/30 text-slate-500 line-through'
                    }`}
                  >
                    {p.playerName}
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* PHASE 3A: MORNING ANNOUNCEMENT */}
        {session.phase === 'mafia_day_morning' && m.morningSummary && (
          <div className="rounded-2xl border border-amber-500/35 bg-slate-950/85 p-6 sm:p-8 space-y-6">
            <div className="flex flex-wrap items-center justify-between gap-4">
              <div className="space-y-2">
                <h3 className="font-display text-2xl sm:text-3xl font-extrabold text-white">
                  {m.morningSummary.headline}
                </h3>
                <p className="text-base text-slate-300">{m.morningSummary.detail}</p>
              </div>
              {m.morningSummary.savedByDoctor && m.morningSummary.casualties.length === 0 && (
                <div className="flex items-center gap-2 rounded-xl border border-emerald-500/40 bg-emerald-950/50 px-4 py-3 text-sm font-bold text-emerald-300">
                  <Shield className="h-5 w-5" />
                  {f.doctorName} Saved the Target
                </div>
              )}
            </div>

            {m.morningSummary.casualties.length > 0 && (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {m.morningSummary.casualties.map((c) => {
                  const pres = getMafiaRolePresentation(c.role, m.theme);
                  return (
                    <div
                      key={c.playerId}
                      className="rounded-xl border border-rose-500/40 bg-rose-950/35 p-4 flex items-center gap-4"
                    >
                      <MafiaRoleArtwork role={c.role} theme={m.theme} className="h-16 w-16 shrink-0" />
                      <div>
                        <p className="font-display text-lg font-bold text-white">{c.playerName}</p>
                        <p className={`text-sm font-semibold ${pres.badgeTextClass}`}>
                          Revealed Role: {pres.name}
                        </p>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}

            {m.pendingRevengeHunterName && (
              <div className="rounded-xl border border-amber-400/50 bg-amber-950/40 px-5 py-4 text-sm font-semibold text-amber-200">
                Final Shot Pending: Waiting for {m.pendingRevengeHunterName} ({f.vigilanteName}) to
                choose one player to take down!
              </div>
            )}

            {isHost && onStartDiscussion && !m.pendingRevengeHunterId && (
              <div className="flex justify-end">
                <button
                  type="button"
                  onClick={onStartDiscussion}
                  className="rounded-xl bg-amber-400 px-6 py-3 text-sm font-bold text-slate-950 hover:bg-amber-300 cursor-pointer"
                >
                  Open Day Discussion
                </button>
              </div>
            )}
          </div>
        )}

        {/* PHASE 3B: DAY DISCUSSION */}
        {session.phase === 'mafia_day_discussion' && (
          <div className="space-y-5">
            <div className="rounded-2xl border border-amber-400/30 bg-slate-950/85 p-5 flex flex-wrap items-center justify-between gap-4">
              <div className="space-y-1">
                <h3 className="font-display text-xl font-bold text-white">
                  Town Hall Debate in Progress
                </h3>
                <p className="text-sm text-slate-300">
                  Question alibis aloud! Voting starts when the clock ends or when{' '}
                  <span className="font-bold text-amber-300 tabular-nums">
                    {m.skipMajorityNeeded}
                  </span>{' '}
                  living players tap Skip to Vote ({m.skipVotesCount} / {m.skipMajorityNeeded}).
                </p>
              </div>

              {isHost && onStartVoting && (
                <button
                  type="button"
                  onClick={onStartVoting}
                  className="flex items-center gap-2 rounded-xl bg-rose-600 px-5 py-3 text-sm font-bold text-white hover:bg-rose-500 whitespace-nowrap cursor-pointer"
                >
                  <Vote className="h-4 w-4" />
                  Start Voting Now
                </button>
              )}
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-3">
              {m.players.map((p) => {
                const deadRole = !p.alive && p.revealedRole
                  ? getMafiaRolePresentation(p.revealedRole, m.theme).name
                  : null;
                return (
                  <div
                    key={p.playerId}
                    className={`rounded-xl border px-4 py-3 space-y-0.5 ${
                      p.alive
                        ? 'border-slate-700 bg-slate-900/90'
                        : 'border-rose-900/40 bg-slate-950/70 opacity-65'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span
                        className={`font-semibold text-sm truncate ${
                          p.alive ? 'text-white' : 'text-slate-400 line-through'
                        }`}
                      >
                        {p.playerName}
                      </span>
                      {!p.alive && <Skull className="h-3.5 w-3.5 text-rose-400 shrink-0" />}
                    </div>
                    <p className="text-xs text-slate-400">
                      {p.alive ? 'Suspect / Alive' : `Ghost · ${deadRole || 'Eliminated'}`}
                    </p>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {/* PHASE 3C: DAY VOTING */}
        {session.phase === 'mafia_day_voting' && (
          <div className="space-y-5">
            <div className="rounded-2xl border border-rose-500/40 bg-slate-950/90 p-5 flex flex-wrap items-center justify-between gap-4">
              <div className="space-y-1">
                <h3 className="font-display text-xl font-bold text-white">
                  {m.votingStage === 'runoff'
                    ? 'Tie-Breaker Runoff Ballot Open'
                    : 'Secret Phone Ballot Open'}
                </h3>
                <p className="text-sm text-slate-300">
                  Individual votes remain hidden until all living players lock in or time expires.
                </p>
              </div>
              <div className="flex items-center gap-4">
                <span className="font-mono-num text-2xl font-extrabold text-amber-300 tabular-nums">
                  {m.votesCastCount} / {m.livingCount} Voted
                </span>
                {isHost && onCloseVoting && (
                  <button
                    type="button"
                    onClick={onCloseVoting}
                    className="flex items-center gap-2 rounded-xl bg-amber-400 px-4 py-2.5 text-sm font-bold text-slate-950 hover:bg-amber-300 whitespace-nowrap cursor-pointer"
                  >
                    <Gavel className="h-4 w-4" />
                    Close Ballot Now
                  </button>
                )}
              </div>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-3">
              {livingPlayers
                .filter(
                  (p) =>
                    m.votingStage !== 'runoff' ||
                    m.runoffCandidateIds.length === 0 ||
                    m.runoffCandidateIds.includes(p.playerId)
                )
                .map((p) => (
                  <div
                    key={p.playerId}
                    className="rounded-xl border border-slate-700 bg-slate-900/90 px-4 py-4 text-center space-y-1"
                  >
                    <p className="font-display text-base font-bold text-white truncate">
                      {p.playerName}
                    </p>
                    <p className="text-xs text-slate-400">
                      {m.votingStage === 'runoff' ? 'Runoff Candidate' : 'On the Ballot'}
                    </p>
                  </div>
                ))}
            </div>
          </div>
        )}

        {/* PHASE 4: VOTE REVEAL & ELIMINATION */}
        {session.phase === 'mafia_vote_reveal' && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
            <div className="lg:col-span-5 rounded-2xl border border-rose-500/40 bg-slate-950/90 p-6 space-y-4">
              {m.voteOutcomeSummary?.eliminatedPlayerName && m.voteOutcomeSummary.eliminatedRole ? (
                <div className="flex items-center gap-4">
                  <MafiaRoleArtwork
                    role={m.voteOutcomeSummary.eliminatedRole}
                    theme={m.theme}
                    className="h-20 w-20 shrink-0"
                  />
                  <div className="space-y-1">
                    <p className="text-xs font-semibold text-rose-300">Eliminated by Ballot</p>
                    <h3 className="font-display text-2xl font-extrabold text-white">
                      {m.voteOutcomeSummary.eliminatedPlayerName}
                    </h3>
                    <p className="text-sm font-bold text-amber-300">
                      True Role:{' '}
                      {
                        getMafiaRolePresentation(
                          m.voteOutcomeSummary.eliminatedRole,
                          m.theme
                        ).name
                      }
                    </p>
                  </div>
                </div>
              ) : (
                <div className="space-y-2">
                  <h3 className="font-display text-2xl font-bold text-white">No Elimination</h3>
                  <p className="text-sm text-slate-300">{m.voteOutcomeSummary?.message}</p>
                </div>
              )}

              {m.pendingRevengeHunterName && (
                <div className="rounded-xl border border-amber-400/50 bg-amber-950/40 px-4 py-3 text-sm font-semibold text-amber-200">
                  Waiting for {m.pendingRevengeHunterName} ({f.vigilanteName}) to pick their final
                  revenge target...
                </div>
              )}

              {isHost && onStartNight && !m.pendingRevengeHunterId && (
                <button
                  type="button"
                  onClick={onStartNight}
                  className="w-full rounded-xl bg-sky-500 px-5 py-3 text-sm font-bold text-slate-950 hover:bg-sky-400 cursor-pointer"
                >
                  Advance to Night {m.roundNumber + 1}
                </button>
              )}
            </div>

            <div className="lg:col-span-7 rounded-2xl border border-slate-800 bg-slate-950/90 p-6 space-y-3">
              <h4 className="font-display text-lg font-bold text-white">
                Public Vote Breakdown
              </h4>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 max-h-72 overflow-y-auto pr-1">
                {(m.voteBreakdown || []).map((entry) => (
                  <div
                    key={entry.voterId}
                    className="flex items-center justify-between rounded-lg border border-slate-800 bg-slate-900 px-3.5 py-2.5 text-sm"
                  >
                    <span className="font-semibold text-slate-200 truncate">{entry.voterName}</span>
                    <span className="text-slate-500 px-2">→</span>
                    <span
                      className={`font-bold truncate ${
                        entry.targetId ? 'text-rose-300' : 'text-slate-400'
                      }`}
                    >
                      {entry.targetName}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* Host-Only Private Moderator Key Drawer (Collapsed by default) */}
        {isHost && m.hostSecretRoles && (
          <div className="border-t border-white/10 pt-4">
            <button
              type="button"
              onClick={() => setShowModeratorKey((prev) => !prev)}
              className="inline-flex items-center gap-2 rounded-lg border border-slate-700 bg-slate-900/90 px-3.5 py-2 text-xs font-semibold text-slate-300 hover:bg-slate-800 cursor-pointer"
            >
              {showModeratorKey ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
              {showModeratorKey
                ? 'Hide Private Moderator Key'
                : 'Reveal Moderator Key (Private Screen Only)'}
            </button>

            {showModeratorKey && (
              <div className="mt-3 grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-2.5 rounded-xl border border-slate-800 bg-slate-950/95 p-4">
                {m.players.map((p) => {
                  const role = m.hostSecretRoles![p.playerId] || 'townsperson';
                  const pres = getMafiaRolePresentation(role, m.theme);
                  return (
                    <div
                      key={p.playerId}
                      className="rounded-lg border border-slate-800 bg-slate-900 px-3 py-2 flex items-center justify-between gap-2 text-xs"
                    >
                      <span className={`font-semibold truncate ${p.alive ? 'text-white' : 'text-slate-500 line-through'}`}>
                        {p.playerName}
                      </span>
                      <span className={`font-bold shrink-0 ${pres.badgeTextClass}`}>{pres.name}</span>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        )}

        {isHost && onPlayAgain && session.phase === 'game_over' && (
          <div className="flex justify-end">
            <button
              type="button"
              onClick={onPlayAgain}
              className="flex items-center gap-2 rounded-xl bg-amber-400 px-5 py-3 text-sm font-bold text-slate-950 hover:bg-amber-300 cursor-pointer"
            >
              <Sparkles className="h-4 w-4" />
              Play Again (Same Lobby)
            </button>
          </div>
        )}
      </div>
    </div>
  );
};
