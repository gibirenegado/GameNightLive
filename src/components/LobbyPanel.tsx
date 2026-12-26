import React, { useState } from 'react';
import { QRCodeCanvas } from 'qrcode.react';
import {
  Check,
  Copy,
  Dices,
  DoorClosed,
  HelpCircle,
  Minus,
  Monitor,
  Moon,
  Play,
  Plus,
  RotateCcw,
  Trash2,
  Tv,
  UserMinus,
  Users,
  Volume2,
  VolumeX,
} from 'lucide-react';
import type {
  BingoPattern,
  BingoRoundConfig,
  LiveSessionState,
  MafiaSettings,
  ScattergoriesCategoryPack,
  ScattergoriesSettings,
} from '../types';
import {
  DEFAULT_SCATTERGORIES_SETTINGS,
  SCATTERGORIES_PACK_META,
  parseCustomCategoriesText,
} from '../data/scattergoriesCategories';
import { BINGO_PATTERNS, BINGO_VARIANTS } from '../utils/bingo';
import { DOND_VARIANTS } from '../utils/dond';
import {
  DEFAULT_MAFIA_SETTINGS,
  getEffectiveMafiaCount,
  getMafiaFactionNames,
  getRecommendedMafiaCount,
} from '../utils/mafia';
import { BingoPatternDiagram } from './BingoArena';

interface LobbyPanelProps {
  session: LiveSessionState;
  isHost: boolean;
  isProjector?: boolean;
  onStartGame?: () => void;
  onAddPlayer?: (name: string) => void;
  onRenamePlayer?: (playerId: string, name: string) => void;
  onKickPlayer?: (playerId: string) => void;
  onAssignTeam?: (playerId: string, team: 'A' | 'B' | null) => void;
  onUpdateTeamNames?: (nameA: string, nameB: string) => void;
  onUpdateBingoConfig?: (rounds: BingoRoundConfig[], autoDrawSec?: number) => void;
  onUpdateMafiaSettings?: (settings: Partial<MafiaSettings>) => void;
  onUpdateScatterSettings?: (settings: Partial<ScattergoriesSettings>) => void;
  onOpenProjector?: () => void;
  onOpenHowToPlay?: () => void;
  onCloseSession?: () => void;
}

export const LobbyPanel: React.FC<LobbyPanelProps> = ({
  session,
  isHost,
  isProjector = false,
  onStartGame,
  onAddPlayer,
  onRenamePlayer,
  onKickPlayer,
  onAssignTeam,
  onUpdateTeamNames,
  onUpdateBingoConfig,
  onUpdateMafiaSettings,
  onUpdateScatterSettings,
  onOpenProjector,
  onOpenHowToPlay,
  onCloseSession,
}) => {
  const [copiedJoin, setCopiedJoin] = useState(false);
  const [copiedProjector, setCopiedProjector] = useState(false);
  const [confirmClose, setConfirmClose] = useState(false);
  const [teamAInput, setTeamAInput] = useState(session.teamNames.A);
  const [teamBInput, setTeamBInput] = useState(session.teamNames.B);
  const [newFloorPlayerName, setNewFloorPlayerName] = useState('');

  const isTheFloor = session.mode === 'the_floor';
  const isBingo = session.mode === 'bingo';
  const isMafia = session.mode === 'mafia_werewolf';
  const isScatter = session.mode === 'scattergories';
  const scatterSettings = session.scattergories?.settings || DEFAULT_SCATTERGORIES_SETTINGS;
  const joinUrl = `${window.location.origin}/?pin=${session.pin}`;
  const projectorUrl = `${window.location.origin}/?mode=projector&pin=${session.pin}`;

  const handleCopyJoin = async () => {
    try {
      await navigator.clipboard.writeText(joinUrl);
      setCopiedJoin(true);
      window.setTimeout(() => setCopiedJoin(false), 1800);
    } catch {
      // ignore clipboard restrictions
    }
  };

  const handleCopyProjector = async () => {
    try {
      await navigator.clipboard.writeText(projectorUrl);
      setCopiedProjector(true);
      window.setTimeout(() => setCopiedProjector(false), 1800);
    } catch {
      // ignore clipboard restrictions
    }
  };

  const handleAddFloorPlayerSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const cleaned = newFloorPlayerName.trim();
    if (!cleaned || !onAddPlayer) return;
    onAddPlayer(cleaned);
    setNewFloorPlayerName('');
  };

  const floorNeedsMorePlayers = isTheFloor && session.players.length < 2;
  const mafiaNeedsMorePlayers = isMafia && session.players.length < 3;
  const mafiaSettings = session.mafiaWerewolf?.settings || DEFAULT_MAFIA_SETTINGS;
  const mafiaNames = getMafiaFactionNames(mafiaSettings.theme);
  const recommendedMafia = getRecommendedMafiaCount(Math.max(5, session.players.length));
  const effectiveMafiaCount = getEffectiveMafiaCount(
    Math.max(3, session.players.length),
    mafiaSettings.mafiaCount
  );

  const lobbyCardShell = isBingo
    ? 'border-sky-200 bg-white shadow-sm'
    : session.mode === 'jeopardy'
      ? 'border-blue-500/40 bg-[#0A1D6E]/90'
      : session.mode === 'family_feud'
        ? 'border-amber-500/40 bg-[#0C1E4A]/95'
        : session.mode === 'millionaire'
          ? 'border-indigo-400/35 bg-[#0B123C]/95'
          : session.mode === 'deal_or_no_deal'
            ? 'border-amber-500/35 bg-[#1B080D]/95'
            : session.mode === 'the_floor'
              ? 'border-cyan-500/35 bg-[#0B1626]/95'
              : session.mode === 'smarter_5th_grader'
                ? 'border-amber-500/45 bg-[#0F3D2E]/95'
                : session.mode === 'mafia_werewolf'
                  ? 'border-rose-500/35 bg-[#120A16]/95'
                  : session.mode === 'scattergories'
                    ? 'border-amber-400/35 bg-[#12192B]/95'
                    : 'border-slate-800 bg-slate-900';

  const modeBadgeColor = isBingo
    ? 'text-sky-700'
    : session.mode === 'jeopardy'
      ? 'text-[#FFCC00]'
      : session.mode === 'the_floor'
        ? 'text-cyan-300'
        : session.mode === 'smarter_5th_grader'
          ? 'text-emerald-300'
          : session.mode === 'mafia_werewolf'
            ? 'text-rose-300'
            : session.mode === 'scattergories'
              ? 'text-amber-300'
              : 'text-amber-400';

  return (
    <div
      className={
        isProjector
          ? 'mx-auto max-w-6xl w-full h-full flex flex-col min-h-0'
          : 'mx-auto max-w-6xl space-y-8'
      }
    >
      <div
        className={`grid grid-cols-1 lg:grid-cols-12 gap-5 items-stretch ${
          isProjector ? 'flex-1 min-h-0' : ''
        }`}
      >
        {/* Left Stage / PIN & Projector Card */}
        <div
          className={`lg:col-span-5 rounded-xl border flex flex-col justify-between ${lobbyCardShell} ${
            isProjector ? 'p-4 space-y-3 min-h-0' : 'p-6 space-y-6'
          }`}
        >
          <div className="space-y-4">
            <div className="space-y-1">
              <p className={`text-xs font-semibold ${modeBadgeColor}`}>
                {session.mode === 'jeopardy'
                  ? 'Jeopardy Live Room'
                  : session.mode === 'family_feud'
                    ? 'Family Feud Live Room'
                    : session.mode === 'millionaire'
                      ? 'Who Wants to Be a Millionaire Live Room'
                      : session.mode === 'bingo'
                        ? `${
                            session.bingo
                              ? BINGO_VARIANTS[session.bingo.variant].name
                              : 'Bingo'
                          } Live Room`
                        : session.mode === 'deal_or_no_deal'
                          ? `${
                              session.dealOrNoDeal
                                ? DOND_VARIANTS[session.dealOrNoDeal.variant].name
                                : 'Deal or No Deal'
                            } Live Room`
                          : session.mode === 'smarter_5th_grader'
                            ? 'Are You Smarter Than a 5th Grader? Live Room'
                            : session.mode === 'mafia_werewolf'
                              ? mafiaSettings.theme === 'werewolf'
                                ? 'Werewolf Live Room'
                                : 'Mafia Live Room'
                              : session.mode === 'scattergories'
                                ? 'Scattergories Live Room'
                                : 'The Floor Live Room'}
              </p>
              <h2
                className={`font-display text-2xl font-bold ${
                  isBingo ? 'text-slate-900' : 'text-white'
                }`}
              >
                {session.gameTitle}
              </h2>
            </div>

            {isTheFloor ? (
              <div className="space-y-4">
                <div className="rounded-xl border border-cyan-400/30 bg-slate-950 p-5 space-y-2.5">
                  <div className="flex items-center gap-2 text-cyan-300">
                    <Monitor className="h-5 w-5 shrink-0" />
                    <span className="text-xs font-bold uppercase tracking-wider">
                      Host-Managed Stage Mode
                    </span>
                  </div>
                  <p className="text-sm font-semibold text-white">
                    No phone login needed for contestants!
                  </p>
                  <p className="text-xs text-slate-400 leading-relaxed">
                    Enter your players&rsquo; names on the right before starting the show. Duelists
                    answer aloud while watching the main or projector display.
                  </p>
                </div>

                <div className="rounded-xl border border-slate-800 bg-slate-950/80 p-4 text-center space-y-1">
                  <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-400">
                    Projector Screen PIN
                  </p>
                  <p className="font-mono-num text-3xl font-extrabold tracking-[0.22em] text-amber-300">
                    {session.pin}
                  </p>
                </div>
              </div>
            ) : (
              <>
                <div
                  className={`rounded-xl border p-4 text-center space-y-1.5 ${
                    isBingo
                      ? 'border-sky-200 bg-sky-50'
                      : 'border-amber-400/30 bg-slate-950/90'
                  }`}
                >
                  <p
                    className={`text-xs font-medium ${
                      isBingo ? 'text-slate-600' : 'text-slate-400'
                    }`}
                  >
                    GAME PIN
                  </p>
                  <p
                    className={`font-mono-num font-extrabold tracking-[0.22em] ${
                      isBingo ? 'text-sky-700' : 'text-amber-300'
                    } ${isProjector ? 'text-4xl' : 'text-5xl'}`}
                  >
                    {session.pin}
                  </p>
                  <p
                    className={`text-xs break-all ${
                      isBingo ? 'text-slate-600' : 'text-slate-400'
                    }`}
                  >
                    {joinUrl}
                  </p>
                </div>

                <div className="flex justify-center pt-1">
                  <div
                    className={`rounded-xl bg-white p-3 ${
                      isBingo ? 'border border-sky-200 shadow-sm' : 'shadow-lg'
                    }`}
                  >
                    <QRCodeCanvas value={joinUrl} size={isProjector ? 132 : 160} level="M" />
                  </div>
                </div>
              </>
            )}
          </div>

          {isHost && (
            <div className="space-y-2.5 pt-2">
              <div className={`grid grid-cols-1 ${isTheFloor ? '' : 'sm:grid-cols-2'} gap-2.5`}>
                {!isTheFloor && (
                  <button
                    type="button"
                    onClick={handleCopyJoin}
                    className={`flex items-center justify-center gap-1.5 rounded-lg border px-3 py-2.5 text-xs font-semibold transition-colors whitespace-nowrap cursor-pointer ${
                      isBingo
                        ? 'border-sky-300 bg-sky-50 text-slate-800 hover:bg-sky-100'
                        : 'border-slate-700 bg-slate-950 text-slate-200 hover:bg-slate-800'
                    }`}
                  >
                    {copiedJoin ? (
                      <Check className={`h-4 w-4 ${isBingo ? 'text-emerald-700' : 'text-emerald-400'}`} />
                    ) : (
                      <Copy className="h-4 w-4" />
                    )}
                    {copiedJoin ? 'Join Link Copied' : 'Copy Join Link'}
                  </button>
                )}
                <button
                  type="button"
                  onClick={handleCopyProjector}
                  className={`flex items-center justify-center gap-1.5 rounded-lg border px-3 py-2.5 text-xs font-semibold transition-colors whitespace-nowrap cursor-pointer ${
                    isBingo
                      ? 'border-sky-300 bg-sky-50 text-sky-800 hover:bg-sky-100'
                      : 'border-amber-400/40 bg-slate-950 text-amber-300 hover:bg-slate-800'
                  }`}
                  title="Copy URL to open Projector Mode in another browser tab"
                >
                  {copiedProjector ? (
                    <Check className={`h-4 w-4 ${isBingo ? 'text-emerald-700' : 'text-emerald-400'}`} />
                  ) : (
                    <Copy className="h-4 w-4" />
                  )}
                  {copiedProjector ? 'Projector Link Copied' : 'Copy Projector Link'}
                </button>
              </div>
              {onOpenProjector && (
                <button
                  type="button"
                  onClick={onOpenProjector}
                  className={`w-full flex items-center justify-center gap-1.5 rounded-lg border px-3 py-2.5 text-xs font-semibold transition-colors cursor-pointer ${
                    isBingo
                      ? 'border-sky-300 bg-sky-50 text-sky-800 hover:bg-sky-100'
                      : 'border-slate-700 bg-slate-950 text-amber-300 hover:bg-slate-800'
                  }`}
                >
                  <Tv className="h-4 w-4" />
                  Switch This Tab to Projector Screen
                </button>
              )}
              {onOpenHowToPlay && (
                <button
                  type="button"
                  onClick={onOpenHowToPlay}
                  className={`w-full flex items-center justify-center gap-2 rounded-lg border px-4 py-2.5 text-xs font-semibold transition-colors cursor-pointer ${
                    isBingo
                      ? 'border-sky-300 bg-sky-50 text-slate-800 hover:bg-sky-100'
                      : 'border-slate-700 bg-slate-950 text-slate-200 hover:bg-slate-800'
                  }`}
                >
                  <HelpCircle className={`h-4 w-4 ${isBingo ? 'text-sky-600' : 'text-amber-400'}`} />
                  Play &ldquo;How to Play&rdquo; Video (Syncs to Projector)
                </button>
              )}
            </div>
          )}
        </div>

        {/* Right Contestants & Teams Panel */}
        <div
          className={`lg:col-span-7 rounded-xl border flex flex-col justify-between ${lobbyCardShell} ${
            isProjector ? 'p-4 space-y-3 min-h-0 overflow-hidden' : 'p-6 space-y-6'
          }`}
        >
          <div className="space-y-5">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-2.5">
                <Users className={`h-5 w-5 ${isBingo ? 'text-sky-600' : 'text-amber-400'}`} />
                <h3
                  className={`font-display text-xl font-bold ${
                    isBingo ? 'text-slate-900' : 'text-white'
                  }`}
                >
                  {isTheFloor
                    ? `Players on The Floor (${session.players.length})`
                    : `Contestants in Lobby (${session.players.length})`}
                </h3>
              </div>
              {isHost && onStartGame && (
                <button
                  type="button"
                  disabled={floorNeedsMorePlayers || mafiaNeedsMorePlayers}
                  onClick={onStartGame}
                  title={
                    floorNeedsMorePlayers
                      ? 'Add at least 2 player names before starting The Floor'
                      : mafiaNeedsMorePlayers
                        ? 'Need at least 3 players in lobby to start Mafia & Werewolf (5–20+ recommended)'
                        : 'Start Live Show'
                  }
                  className={`flex items-center gap-2 rounded-lg px-5 py-2.5 text-sm font-bold disabled:opacity-45 disabled:cursor-not-allowed transition-colors whitespace-nowrap cursor-pointer ${
                    isBingo
                      ? 'bg-emerald-600 text-white hover:bg-emerald-700 shadow-sm'
                      : 'bg-emerald-500 text-slate-950 hover:bg-emerald-400'
                  }`}
                >
                  <Play className="h-4 w-4 fill-current" />
                  {isTheFloor
                    ? 'Start The Floor'
                    : isMafia
                      ? 'Deal Secret Roles & Start'
                      : 'Start Live Show'}
                </button>
              )}
            </div>

            {/* The Floor Host Player Name Entry */}
            {isTheFloor && isHost && onAddPlayer && (
              <form
                onSubmit={handleAddFloorPlayerSubmit}
                className="rounded-xl border border-cyan-500/30 bg-slate-950 p-4 space-y-2.5"
              >
                <div className="flex items-center justify-between gap-2">
                  <label className="text-xs font-bold uppercase tracking-wider text-cyan-300">
                    Enter Contestant Names Before Starting
                  </label>
                  <span className="text-[11px] text-slate-400">
                    Tip: separate multiple names with commas
                  </span>
                </div>
                <div className="flex flex-col sm:flex-row gap-2.5">
                  <input
                    type="text"
                    value={newFloorPlayerName}
                    onChange={(e) => setNewFloorPlayerName(e.target.value)}
                    placeholder="e.g., Marco, Bea, Carlo, Nina"
                    className="flex-1 rounded-lg border border-slate-700 bg-slate-900 px-3.5 py-2.5 text-sm text-white placeholder:text-slate-500 focus:border-cyan-400 focus:outline-none"
                  />
                  <button
                    type="submit"
                    disabled={!newFloorPlayerName.trim()}
                    className="inline-flex items-center justify-center gap-1.5 rounded-lg bg-cyan-500 hover:bg-cyan-400 disabled:opacity-45 px-4 py-2.5 text-sm font-bold text-slate-950 transition-colors whitespace-nowrap cursor-pointer"
                  >
                    <Plus className="h-4 w-4" />
                    Add Player
                  </button>
                </div>
                {floorNeedsMorePlayers && (
                  <p className="text-xs text-amber-300">
                    Add at least {2 - session.players.length} more{' '}
                    {2 - session.players.length === 1 ? 'player' : 'players'} to launch the first
                    duel.
                  </p>
                )}
              </form>
            )}

            {/* Bingo Rounds & Pattern Configurator */}
            {isBingo && session.bingo && (
              <div className="rounded-xl border border-sky-200 bg-sky-50 p-4 space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <p className="text-xs font-bold uppercase tracking-wider text-sky-800">
                      Bingo Rounds &amp; Pattern Setup ({session.bingo.settings.rounds.length}{' '}
                      {session.bingo.settings.rounds.length === 1 ? 'Round' : 'Rounds'})
                    </p>
                    <p className="text-[11px] text-slate-600">
                      Choose how many rounds to play and the winning pattern per round (including Blackout).
                    </p>
                  </div>
                  {isHost && onUpdateBingoConfig && (
                    <div className="flex items-center gap-2">
                      <select
                        value={session.bingo.settings.autoDrawSec}
                        onChange={(e) =>
                          onUpdateBingoConfig(
                            session.bingo!.settings.rounds,
                            Number(e.target.value)
                          )
                        }
                        className="rounded-lg border border-sky-300 bg-white px-2.5 py-1.5 text-xs font-semibold text-slate-800 focus:border-sky-600 focus:outline-none"
                      >
                        <option value={0}>Manual Spin</option>
                        <option value={3}>Auto-Spin: 3s</option>
                        <option value={5}>Auto-Spin: 5s</option>
                        <option value={8}>Auto-Spin: 8s</option>
                        <option value={12}>Auto-Spin: 12s</option>
                      </select>
                      {session.bingo.settings.rounds.length < 10 && (
                        <button
                          type="button"
                          onClick={() => {
                            const cur = session.bingo!.settings.rounds;
                            onUpdateBingoConfig([
                              ...cur,
                              {
                                roundNumber: cur.length + 1,
                                pattern: 'blackout',
                                prize: 3000,
                              },
                            ]);
                          }}
                          className="inline-flex items-center gap-1 rounded-lg bg-amber-400 px-2.5 py-1.5 text-xs font-bold text-slate-950 hover:bg-amber-300 cursor-pointer"
                        >
                          <Plus className="h-3.5 w-3.5" />
                          Round
                        </button>
                      )}
                    </div>
                  )}
                </div>

                <div className="space-y-2 max-h-[220px] overflow-y-auto pr-1">
                  {session.bingo.settings.rounds.map((r, rIdx) => (
                    <div
                      key={rIdx}
                      className="flex flex-wrap sm:flex-nowrap items-center gap-2.5 rounded-lg border border-sky-200 bg-white px-3 py-2"
                    >
                      <BingoPatternDiagram
                        pattern={r.pattern}
                        gridSize={session.bingo!.gridSize}
                        size="xs"
                        light
                      />
                      <span className="font-mono-num text-xs font-bold text-sky-800 w-14 shrink-0">
                        Round {rIdx + 1}
                      </span>

                      {isHost && onUpdateBingoConfig ? (
                        <>
                          <select
                            value={r.pattern}
                            onChange={(e) => {
                              const next = session.bingo!.settings.rounds.map((item, idx) =>
                                idx === rIdx
                                  ? { ...item, pattern: e.target.value as BingoPattern }
                                  : item
                              );
                              onUpdateBingoConfig(next);
                            }}
                            className="flex-1 min-w-[140px] rounded-lg border border-sky-300 bg-sky-50 px-2.5 py-1.5 text-xs text-slate-900 focus:border-sky-600 focus:outline-none"
                          >
                            {BINGO_PATTERNS.map((p) => (
                              <option key={p.id} value={p.id}>
                                {p.label}
                              </option>
                            ))}
                          </select>
                          <input
                            type="number"
                            min={0}
                            step={500}
                            value={r.prize}
                            onChange={(e) => {
                              const next = session.bingo!.settings.rounds.map((item, idx) =>
                                idx === rIdx
                                  ? {
                                      ...item,
                                      prize: Math.max(0, Math.round(Number(e.target.value))),
                                    }
                                  : item
                              );
                              onUpdateBingoConfig(next);
                            }}
                            className="w-24 rounded-lg border border-sky-300 bg-sky-50 px-2 py-1.5 font-mono-num text-xs font-bold text-emerald-700 focus:border-sky-600 focus:outline-none"
                            aria-label={`Round ${rIdx + 1} prize`}
                          />
                          {session.bingo!.settings.rounds.length > 1 && (
                            <button
                              type="button"
                              onClick={() => {
                                const next = session
                                  .bingo!.settings.rounds.filter((_, idx) => idx !== rIdx)
                                  .map((item, idx) => ({ ...item, roundNumber: idx + 1 }));
                                onUpdateBingoConfig(next);
                              }}
                              className="rounded p-1 text-slate-500 hover:bg-rose-100 hover:text-rose-700 cursor-pointer"
                              title="Remove round"
                            >
                              <Trash2 className="h-3.5 w-3.5" />
                            </button>
                          )}
                        </>
                      ) : (
                        <span className="text-xs text-slate-800 font-medium">
                          {BINGO_PATTERNS.find((p) => p.id === r.pattern)?.label} · ₱
                          {r.prize.toLocaleString('en-PH')}
                        </span>
                      )}
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Family Feud Customizable Team Names */}
            {session.mode === 'family_feud' && (
              <div className="rounded-xl border border-slate-800 bg-slate-950 p-4 space-y-3">
                <p className="text-xs font-semibold text-slate-400">Competing Families / Teams</p>
                {isHost && onUpdateTeamNames ? (
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div className="flex items-center gap-2">
                      <span className="font-mono-num text-xs font-bold text-amber-400">A</span>
                      <input
                        type="text"
                        value={teamAInput}
                        onChange={(e) => setTeamAInput(e.target.value)}
                        onBlur={() => onUpdateTeamNames(teamAInput, teamBInput)}
                        className="flex-1 rounded-lg border border-slate-700 bg-slate-900 px-3 py-1.5 text-sm font-semibold text-white"
                      />
                    </div>
                    <div className="flex items-center gap-2">
                      <span className="font-mono-num text-xs font-bold text-emerald-400">B</span>
                      <input
                        type="text"
                        value={teamBInput}
                        onChange={(e) => setTeamBInput(e.target.value)}
                        onBlur={() => onUpdateTeamNames(teamAInput, teamBInput)}
                        className="flex-1 rounded-lg border border-slate-700 bg-slate-900 px-3 py-1.5 text-sm font-semibold text-white"
                      />
                    </div>
                  </div>
                ) : (
                  <div className="grid grid-cols-2 gap-4 text-center">
                    <div className="rounded-lg bg-slate-900 py-2 font-display font-bold text-amber-300">
                      {session.teamNames.A}
                    </div>
                    <div className="rounded-lg bg-slate-900 py-2 font-display font-bold text-emerald-300">
                      {session.teamNames.B}
                    </div>
                  </div>
                )}
              </div>
            )}

            {/* Mafia & Werewolf Host Role & Timer Config */}
            {isMafia && (
              <div className="rounded-xl border border-rose-500/30 bg-slate-950/90 p-4 space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <Moon className="h-4 w-4 text-rose-400" />
                    <p className="text-xs font-bold uppercase tracking-wider text-rose-300">
                      Role Deck &amp; Moderator Setup
                    </p>
                  </div>
                  <p className="text-[11px] text-slate-400">
                    {session.players.length < 3
                      ? `Need ${3 - session.players.length} more to start (5–20+ ideal)`
                      : session.players.length < 5
                        ? '5–20+ players ideal for full role balance'
                        : `${session.players.length} seated · ${effectiveMafiaCount} ${
                            effectiveMafiaCount === 1
                              ? mafiaNames.evilSingular
                              : mafiaNames.evilPlural
                          }`}
                  </p>
                </div>

                {isHost && !isProjector && onUpdateMafiaSettings ? (
                  <div className="space-y-4">
                    {/* Theme + Mafia Count */}
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      <div className="space-y-1.5">
                        <label className="text-[11px] font-semibold uppercase tracking-wider text-slate-400">
                          Game Theme
                        </label>
                        <div className="grid grid-cols-2 gap-1.5">
                          {(['mafia', 'werewolf'] as const).map((t) => (
                            <button
                              key={t}
                              type="button"
                              onClick={() => onUpdateMafiaSettings({ theme: t })}
                              className={`rounded-lg border px-3 py-2 text-xs font-bold transition-colors cursor-pointer ${
                                mafiaSettings.theme === t
                                  ? 'border-rose-400 bg-rose-500/20 text-white'
                                  : 'border-slate-800 bg-slate-900 text-slate-400 hover:text-white'
                              }`}
                            >
                              {t === 'mafia' ? 'Mafia Noir' : 'Werewolf Village'}
                            </button>
                          ))}
                        </div>
                      </div>

                      <div className="space-y-1.5">
                        <div className="flex items-center justify-between">
                          <label className="text-[11px] font-semibold uppercase tracking-wider text-slate-400">
                            {mafiaNames.evilPlural} Count
                          </label>
                          {mafiaSettings.mafiaCount !== null && (
                            <button
                              type="button"
                              onClick={() => onUpdateMafiaSettings({ mafiaCount: null })}
                              className="inline-flex items-center gap-1 text-[11px] font-semibold text-amber-300 hover:text-amber-200 cursor-pointer"
                            >
                              <RotateCcw className="h-3 w-3" />
                              Auto ({recommendedMafia})
                            </button>
                          )}
                        </div>
                        <div className="flex items-center gap-2 rounded-lg border border-slate-800 bg-slate-900 px-2.5 py-1.5">
                          <button
                            type="button"
                            onClick={() =>
                              onUpdateMafiaSettings({
                                mafiaCount: Math.max(1, effectiveMafiaCount - 1),
                              })
                            }
                            className="rounded border border-slate-700 p-1 text-slate-300 hover:bg-slate-800 cursor-pointer"
                            aria-label="Decrease Mafia count"
                          >
                            <Minus className="h-3.5 w-3.5" />
                          </button>
                          <div className="flex-1 text-center font-mono-num text-sm font-bold text-white">
                            {effectiveMafiaCount}{' '}
                            <span className="text-[11px] font-normal text-slate-400">
                              {mafiaSettings.mafiaCount === null ? '(Auto)' : '(Manual)'}
                            </span>
                          </div>
                          <button
                            type="button"
                            onClick={() =>
                              onUpdateMafiaSettings({
                                mafiaCount: Math.min(
                                  Math.max(1, Math.floor(Math.max(5, session.players.length) / 2)),
                                  effectiveMafiaCount + 1
                                ),
                              })
                            }
                            className="rounded border border-slate-700 p-1 text-slate-300 hover:bg-slate-800 cursor-pointer"
                            aria-label="Increase Mafia count"
                          >
                            <Plus className="h-3.5 w-3.5" />
                          </button>
                        </div>
                      </div>
                    </div>

                    {/* Special Roles Toggles */}
                    <div className="space-y-2">
                      <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-400">
                        Special Roles Included
                      </p>
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                        <div className="rounded-lg border border-slate-800 bg-slate-900/90 p-2.5 space-y-2">
                          <label className="flex items-center justify-between gap-2 text-xs font-semibold text-white cursor-pointer">
                            <span>{mafiaNames.doctorName} (Protector)</span>
                            <input
                              type="checkbox"
                              checked={mafiaSettings.enableDoctor}
                              onChange={(e) =>
                                onUpdateMafiaSettings({ enableDoctor: e.target.checked })
                              }
                              className="h-4 w-4 accent-emerald-500 cursor-pointer"
                            />
                          </label>
                          {mafiaSettings.enableDoctor && (
                            <div className="flex flex-wrap gap-3 pt-1 border-t border-slate-800 text-[11px] text-slate-400">
                              <label className="flex items-center gap-1.5 cursor-pointer">
                                <input
                                  type="checkbox"
                                  checked={mafiaSettings.doctorCanSelfHeal}
                                  onChange={(e) =>
                                    onUpdateMafiaSettings({
                                      doctorCanSelfHeal: e.target.checked,
                                    })
                                  }
                                  className="accent-emerald-500"
                                />
                                Self-Heal
                              </label>
                              <label className="flex items-center gap-1.5 cursor-pointer">
                                <input
                                  type="checkbox"
                                  checked={mafiaSettings.doctorNoConsecutiveRepeat}
                                  onChange={(e) =>
                                    onUpdateMafiaSettings({
                                      doctorNoConsecutiveRepeat: e.target.checked,
                                    })
                                  }
                                  className="accent-emerald-500"
                                />
                                No 2x Repeat
                              </label>
                            </div>
                          )}
                        </div>

                        <label className="rounded-lg border border-slate-800 bg-slate-900/90 p-2.5 flex items-center justify-between gap-2 text-xs font-semibold text-white cursor-pointer">
                          <span>{mafiaNames.detectiveName} (Investigator)</span>
                          <input
                            type="checkbox"
                            checked={mafiaSettings.enableDetective}
                            onChange={(e) =>
                              onUpdateMafiaSettings({ enableDetective: e.target.checked })
                            }
                            className="h-4 w-4 accent-sky-500 cursor-pointer"
                          />
                        </label>

                        <div className="rounded-lg border border-slate-800 bg-slate-900/90 p-2.5 space-y-2">
                          <label className="flex items-center justify-between gap-2 text-xs font-semibold text-white cursor-pointer">
                            <span>{mafiaNames.vigilanteName} (1x Shot)</span>
                            <input
                              type="checkbox"
                              checked={mafiaSettings.enableVigilante}
                              onChange={(e) =>
                                onUpdateMafiaSettings({ enableVigilante: e.target.checked })
                              }
                              className="h-4 w-4 accent-amber-500 cursor-pointer"
                            />
                          </label>
                          {mafiaSettings.enableVigilante && (
                            <div className="flex gap-1.5 pt-1 border-t border-slate-800">
                              {(['night_shot', 'on_death'] as const).map((modeOpt) => (
                                <button
                                  key={modeOpt}
                                  type="button"
                                  onClick={() =>
                                    onUpdateMafiaSettings({ vigilanteMode: modeOpt })
                                  }
                                  className={`flex-1 rounded px-2 py-1 text-[11px] font-semibold cursor-pointer ${
                                    mafiaSettings.vigilanteMode === modeOpt
                                      ? 'bg-amber-400/20 text-amber-200 border border-amber-400/50'
                                      : 'bg-slate-950 text-slate-400 border border-slate-800'
                                  }`}
                                >
                                  {modeOpt === 'night_shot' ? 'Night Shot' : 'On Death'}
                                </button>
                              ))}
                            </div>
                          )}
                        </div>

                        <label className="rounded-lg border border-slate-800 bg-slate-900/90 p-2.5 flex items-center justify-between gap-2 text-xs font-semibold text-white cursor-pointer">
                          <span>{mafiaNames.jesterName} (Neutral Bait)</span>
                          <input
                            type="checkbox"
                            checked={mafiaSettings.enableJester}
                            onChange={(e) =>
                              onUpdateMafiaSettings({ enableJester: e.target.checked })
                            }
                            className="h-4 w-4 accent-purple-500 cursor-pointer"
                          />
                        </label>
                      </div>
                    </div>

                    {/* Timers & Voice Moderator */}
                    <div className="space-y-2">
                      <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-400">
                        Phase Timers &amp; Voice Pace
                      </p>
                      <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                        <label className="space-y-1 text-[11px] text-slate-400">
                          <span>Night Fall (Close Eyes)</span>
                          <select
                            value={mafiaSettings.nightSleepSec ?? 7}
                            onChange={(e) =>
                              onUpdateMafiaSettings({
                                nightSleepSec: Number(e.target.value),
                              })
                            }
                            className="w-full rounded-lg border border-slate-700 bg-slate-900 px-2 py-1.5 text-xs font-semibold text-white"
                          >
                            {[4, 6, 7, 9, 12, 15].map((s) => (
                              <option key={s} value={s}>{s}s</option>
                            ))}
                          </select>
                        </label>

                        <label className="space-y-1 text-[11px] text-slate-400">
                          <span>Night Role Turn</span>
                          <select
                            value={mafiaSettings.nightActionTimeoutSec}
                            onChange={(e) =>
                              onUpdateMafiaSettings({
                                nightActionTimeoutSec: Number(e.target.value),
                              })
                            }
                            className="w-full rounded-lg border border-slate-700 bg-slate-900 px-2 py-1.5 text-xs font-semibold text-white"
                          >
                            {[10, 15, 20, 25, 30, 45, 60, 90].map((s) => (
                              <option key={s} value={s}>{s}s</option>
                            ))}
                          </select>
                        </label>

                        <label className="space-y-1 text-[11px] text-slate-400">
                          <span>Role Transition</span>
                          <select
                            value={mafiaSettings.nightTransitionSec ?? 4}
                            onChange={(e) =>
                              onUpdateMafiaSettings({
                                nightTransitionSec: Number(e.target.value),
                              })
                            }
                            className="w-full rounded-lg border border-slate-700 bg-slate-900 px-2 py-1.5 text-xs font-semibold text-white"
                          >
                            {[2, 3, 4, 5, 7, 10].map((s) => (
                              <option key={s} value={s}>{s}s</option>
                            ))}
                          </select>
                        </label>

                        <label className="space-y-1 text-[11px] text-slate-400">
                          <span>Morning Reveal</span>
                          <select
                            value={mafiaSettings.morningRevealSec ?? 9}
                            onChange={(e) =>
                              onUpdateMafiaSettings({
                                morningRevealSec: Number(e.target.value),
                              })
                            }
                            className="w-full rounded-lg border border-slate-700 bg-slate-900 px-2 py-1.5 text-xs font-semibold text-white"
                          >
                            {[5, 7, 9, 12, 15, 20].map((s) => (
                              <option key={s} value={s}>{s}s</option>
                            ))}
                          </select>
                        </label>

                        <label className="space-y-1 text-[11px] text-slate-400">
                          <span>Day Discuss</span>
                          <select
                            value={mafiaSettings.discussionTimerSec}
                            onChange={(e) =>
                              onUpdateMafiaSettings({
                                discussionTimerSec: Number(e.target.value),
                              })
                            }
                            className="w-full rounded-lg border border-slate-700 bg-slate-900 px-2 py-1.5 text-xs font-semibold text-white"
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

                        <label className="space-y-1 text-[11px] text-slate-400">
                          <span>Day Voting</span>
                          <select
                            value={mafiaSettings.votingTimerSec ?? 45}
                            onChange={(e) =>
                              onUpdateMafiaSettings({
                                votingTimerSec: Number(e.target.value),
                              })
                            }
                            className="w-full rounded-lg border border-slate-700 bg-slate-900 px-2 py-1.5 text-xs font-semibold text-white"
                          >
                            {[15, 20, 30, 45, 60, 90, 120].map((s) => (
                              <option key={s} value={s}>{s}s</option>
                            ))}
                          </select>
                        </label>

                        <label className="space-y-1 text-[11px] text-slate-400">
                          <span>Vote Tie Rule</span>
                          <select
                            value={mafiaSettings.tieRule}
                            onChange={(e) =>
                              onUpdateMafiaSettings({
                                tieRule:
                                  e.target.value === 'no_elimination'
                                    ? 'no_elimination'
                                    : 'runoff',
                              })
                            }
                            className="w-full rounded-lg border border-slate-700 bg-slate-900 px-2 py-1.5 text-xs font-semibold text-white"
                          >
                            <option value="runoff">Runoff Vote</option>
                            <option value="no_elimination">No Elimination</option>
                          </select>
                        </label>

                        <label className="space-y-1 text-[11px] text-slate-400">
                          <span>Tie Runoff Timer</span>
                          <select
                            value={mafiaSettings.runoffTimerSec ?? 30}
                            onChange={(e) =>
                              onUpdateMafiaSettings({
                                runoffTimerSec: Number(e.target.value),
                              })
                            }
                            className="w-full rounded-lg border border-slate-700 bg-slate-900 px-2 py-1.5 text-xs font-semibold text-white"
                          >
                            {[15, 20, 30, 45, 60, 90].map((s) => (
                              <option key={s} value={s}>{s}s</option>
                            ))}
                          </select>
                        </label>

                        <label className="space-y-1 text-[11px] text-slate-400">
                          <span>Vote Reveal Pause</span>
                          <select
                            value={mafiaSettings.voteRevealSec ?? 10}
                            onChange={(e) =>
                              onUpdateMafiaSettings({
                                voteRevealSec: Number(e.target.value),
                              })
                            }
                            className="w-full rounded-lg border border-slate-700 bg-slate-900 px-2 py-1.5 text-xs font-semibold text-white"
                          >
                            {[5, 8, 10, 12, 15, 20].map((s) => (
                              <option key={s} value={s}>{s}s</option>
                            ))}
                          </select>
                        </label>
                      </div>

                      <div className="grid grid-cols-2 gap-2 pt-1">
                        <label className="space-y-1 text-[11px] text-slate-400">
                          <span>AI Voice Speed</span>
                          <select
                            value={mafiaSettings.voiceRate ?? 0.9}
                            onChange={(e) =>
                              onUpdateMafiaSettings({
                                voiceRate: Number(e.target.value),
                              })
                            }
                            className="w-full rounded-lg border border-slate-700 bg-slate-900 px-2 py-1.5 text-xs font-semibold text-white"
                          >
                            <option value={0.78}>Slow Dramatic (0.78x)</option>
                            <option value={0.9}>Normal Narrator (0.90x)</option>
                            <option value={1.05}>Brisk Pace (1.05x)</option>
                          </select>
                        </label>

                        <div className="space-y-1 text-[11px] text-slate-400">
                          <span>AI Voice</span>
                          <button
                            type="button"
                            onClick={() =>
                              onUpdateMafiaSettings({
                                voiceModeratorEnabled: !mafiaSettings.voiceModeratorEnabled,
                              })
                            }
                            className={`w-full flex items-center justify-center gap-1.5 rounded-lg border px-2 py-1.5 text-xs font-semibold cursor-pointer ${
                              mafiaSettings.voiceModeratorEnabled
                                ? 'border-emerald-500/50 bg-emerald-500/15 text-emerald-200'
                                : 'border-slate-700 bg-slate-900 text-slate-400'
                            }`}
                          >
                            {mafiaSettings.voiceModeratorEnabled ? (
                              <Volume2 className="h-3.5 w-3.5" />
                            ) : (
                              <VolumeX className="h-3.5 w-3.5" />
                            )}
                            {mafiaSettings.voiceModeratorEnabled ? 'Voice On' : 'Muted'}
                          </button>
                        </div>
                      </div>
                    </div>
                  </div>
                ) : (
                  <p className="text-xs text-slate-300 leading-relaxed">
                    {mafiaSettings.theme === 'werewolf' ? 'Werewolf Village' : 'Mafia Noir'} Edition ·{' '}
                    {effectiveMafiaCount}{' '}
                    {effectiveMafiaCount === 1 ? mafiaNames.evilSingular : mafiaNames.evilPlural}
                    {mafiaSettings.enableDoctor ? ` · ${mafiaNames.doctorName}` : ''}
                    {mafiaSettings.enableDetective ? ` · ${mafiaNames.detectiveName}` : ''}
                    {mafiaSettings.enableVigilante ? ` · ${mafiaNames.vigilanteName}` : ''}
                    {mafiaSettings.enableJester ? ` · ${mafiaNames.jesterName}` : ''} ·{' '}
                    {Math.round(mafiaSettings.discussionTimerSec / 60)}m Day /{' '}
                    {mafiaSettings.nightActionTimeoutSec}s Night
                  </p>
                )}
              </div>
            )}

            {/* Scattergories Host Match Setup */}
            {isScatter && (
              <div className="rounded-xl border border-amber-400/30 bg-slate-950/90 p-4 space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <Dices className="h-4 w-4 text-amber-400" />
                    <p className="text-xs font-bold uppercase tracking-wider text-amber-300">
                      Scattergories Rules &amp; Category Pack
                    </p>
                  </div>
                  <p className="text-[11px] text-slate-400 font-mono-num">
                    {scatterSettings.totalRounds} Rds · {scatterSettings.categoriesPerRound} Qs · {scatterSettings.questionTimerSec ?? 20}s / Q
                  </p>
                </div>

                {isHost && !isProjector && onUpdateScatterSettings ? (
                  <div className="space-y-3">
                    <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
                      <div>
                        <label className="block text-[11px] text-slate-400 mb-1">Rounds</label>
                        <input
                          type="number"
                          min={1}
                          max={15}
                          value={scatterSettings.totalRounds}
                          onChange={(e) =>
                            onUpdateScatterSettings({
                              totalRounds: Math.max(1, Math.min(15, Number(e.target.value) || 3)),
                            })
                          }
                          className="w-full rounded-lg border border-slate-700 bg-slate-900 px-2.5 py-2 text-xs font-mono-num text-white"
                        />
                      </div>

                      <div>
                        <label className="block text-[11px] text-slate-400 mb-1">Categories</label>
                        <select
                          value={scatterSettings.categoriesPerRound}
                          onChange={(e) =>
                            onUpdateScatterSettings({
                              categoriesPerRound: Number(e.target.value) === 10 ? 10 : 12,
                            })
                          }
                          className="w-full rounded-lg border border-slate-700 bg-slate-900 px-2.5 py-2 text-xs text-white"
                        >
                          <option value={10}>10 / round</option>
                          <option value={12}>12 / round</option>
                        </select>
                      </div>

                      <div>
                        <label className="block text-[11px] text-slate-400 mb-1">Sec / Question</label>
                        <input
                          type="number"
                          min={5}
                          max={120}
                          value={scatterSettings.questionTimerSec ?? 20}
                          onChange={(e) => {
                            const val = Math.max(5, Math.min(120, Number(e.target.value) || 20));
                            onUpdateScatterSettings({
                              questionTimerSec: val,
                              timerDurationSec: val,
                            });
                          }}
                          className="w-full rounded-lg border border-slate-700 bg-slate-900 px-2.5 py-2 text-xs font-mono-num text-white"
                        />
                      </div>

                      <div>
                        <label className="block text-[11px] text-slate-400 mb-1">Letter Die</label>
                        <select
                          value={scatterSettings.letterPool}
                          onChange={(e) =>
                            onUpdateScatterSettings({
                              letterPool: e.target.value === 'full_26' ? 'full_26' : 'standard_20',
                            })
                          }
                          className="w-full rounded-lg border border-slate-700 bg-slate-900 px-2.5 py-2 text-xs text-white"
                        >
                          <option value="standard_20">20-Letter Die</option>
                          <option value="full_26">Full A–Z</option>
                        </select>
                      </div>
                    </div>

                    <div className="flex flex-wrap items-center gap-1.5">
                      <span className="text-[11px] text-slate-400 mr-1">Timer presets:</span>
                      {[10, 15, 20, 30, 45, 60].map((sec) => {
                        const active = (scatterSettings.questionTimerSec ?? 20) === sec;
                        return (
                          <button
                            key={sec}
                            type="button"
                            onClick={() =>
                              onUpdateScatterSettings({
                                questionTimerSec: sec,
                                timerDurationSec: sec,
                              })
                            }
                            className={`rounded-md border px-2 py-1 text-[11px] font-mono-num font-semibold cursor-pointer ${
                              active
                                ? 'border-amber-400 bg-amber-400/20 text-amber-200'
                                : 'border-slate-700 bg-slate-900 text-slate-300 hover:bg-slate-800'
                            }`}
                          >
                            {sec}s
                          </button>
                        );
                      })}
                    </div>

                    <div>
                      <label className="block text-[11px] text-slate-400 mb-1">Category Pack</label>
                      <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                        {([
                          'classic_mix',
                          'pop_culture',
                          'all_ages_family',
                          'philippines',
                          'philippine_agriculture',
                          'custom',
                        ] as ScattergoriesCategoryPack[]).map((packId) => (
                          <button
                            key={packId}
                            type="button"
                            onClick={() => onUpdateScatterSettings({ categoryPack: packId })}
                            className={`rounded-lg border px-2.5 py-2 text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap truncate ${
                              scatterSettings.categoryPack === packId
                                ? 'border-amber-400 bg-amber-400/20 text-amber-200'
                                : 'border-slate-700 bg-slate-900 text-slate-300 hover:bg-slate-800'
                            }`}
                          >
                            {SCATTERGORIES_PACK_META[packId].shortLabel}
                          </button>
                        ))}
                      </div>
                    </div>

                    {scatterSettings.categoryPack === 'custom' && (
                      <div>
                        <label className="block text-[11px] text-slate-400 mb-1">
                          Custom Categories (one per line · {scatterSettings.customCategories.length} added)
                        </label>
                        <textarea
                          rows={4}
                          defaultValue={scatterSettings.customCategories.join('\n')}
                          onBlur={(e) =>
                            onUpdateScatterSettings({
                              customCategories: parseCustomCategoriesText(e.target.value),
                            })
                          }
                          placeholder={'Type or paste one category per line...\nThings you find at a festival\nFavorite local snacks'}
                          className="w-full rounded-lg border border-slate-700 bg-slate-900 px-3 py-2 text-xs text-white placeholder:text-slate-500 focus:border-amber-400 focus:outline-none"
                        />
                      </div>
                    )}

                    <div className="flex flex-wrap items-center gap-5 pt-1">
                      <label className="inline-flex items-center gap-2 text-xs text-slate-200 cursor-pointer">
                        <input
                          type="checkbox"
                          checked={scatterSettings.alliterationBonus}
                          onChange={(e) =>
                            onUpdateScatterSettings({ alliterationBonus: e.target.checked })
                          }
                          className="h-4 w-4 accent-amber-400"
                        />
                        Alliteration Bonus (+1 per extra word, max +3)
                      </label>
                      <label className="inline-flex items-center gap-2 text-xs text-slate-200 cursor-pointer">
                        <input
                          type="checkbox"
                          checked={scatterSettings.soundEffectsEnabled}
                          onChange={(e) =>
                            onUpdateScatterSettings({ soundEffectsEnabled: e.target.checked })
                          }
                          className="h-4 w-4 accent-amber-400"
                        />
                        Die &amp; Stamp SFX
                      </label>
                    </div>
                  </div>
                ) : (
                  <p className="text-xs text-slate-300 leading-relaxed">
                    {SCATTERGORIES_PACK_META[scatterSettings.categoryPack].label} ·{' '}
                    {scatterSettings.totalRounds} Rounds · {scatterSettings.categoriesPerRound} Questions ·{' '}
                    {scatterSettings.questionTimerSec ?? 20}s / Question ·{' '}
                    {scatterSettings.letterPool === 'full_26' ? 'Full A–Z' : 'Standard 20-Letter Die'}
                    {scatterSettings.alliterationBonus ? ' · Alliteration Bonus On' : ''}
                  </p>
                )}
              </div>
            )}

            {/* Player List */}
            {session.players.length === 0 ? (
              <div
                className={`rounded-xl border border-dashed p-10 text-center space-y-2 ${
                  isBingo
                    ? 'border-sky-300 bg-sky-50/70'
                    : 'border-slate-800 bg-slate-950/60'
                }`}
              >
                {isTheFloor ? (
                  <>
                    <p className="text-base font-medium text-slate-300">
                      No players added yet for this show.
                    </p>
                    <p className="text-xs text-slate-500">
                      Use the input box above to add the contestant names—no phone joining required.
                    </p>
                  </>
                ) : (
                  <>
                    <p
                      className={`text-base font-medium ${
                        isBingo ? 'text-slate-700' : 'text-slate-300'
                      }`}
                    >
                      Waiting for contestants to scan QR code or enter PIN {session.pin}
                    </p>
                    <p className={`text-xs ${isBingo ? 'text-slate-600' : 'text-slate-500'}`}>
                      You can start the show anytime — players can also join mid-game.
                    </p>
                  </>
                )}
              </div>
            ) : (
              <div
                className={`grid grid-cols-1 sm:grid-cols-2 gap-2.5 pr-1 ${
                  isProjector ? 'overflow-hidden' : 'max-h-[360px] overflow-y-auto'
                }`}
              >
                {(isProjector ? session.players.slice(0, 14) : session.players).map((player, idx) => (
                  <div
                    key={player.id}
                    className={`flex items-center justify-between gap-2 rounded-lg border px-3.5 py-2.5 ${
                      isBingo
                        ? 'border-sky-200 bg-sky-50'
                        : 'border-slate-800 bg-slate-950'
                    }`}
                  >
                    <div className="min-w-0 flex-1">
                      {isTheFloor && isHost && onRenamePlayer ? (
                        <input
                          type="text"
                          defaultValue={player.name}
                          maxLength={28}
                          onBlur={(e) => {
                            const val = e.target.value.trim();
                            if (val && val !== player.name) {
                              onRenamePlayer(player.id, val);
                            } else {
                              e.target.value = player.name;
                            }
                          }}
                          className="w-full rounded bg-transparent border border-transparent hover:border-slate-700 focus:border-cyan-400 focus:bg-slate-900 px-1.5 py-0.5 text-sm font-semibold text-white focus:outline-none"
                        />
                      ) : (
                        <p
                          className={`text-sm font-semibold truncate ${
                            isBingo ? 'text-slate-900' : 'text-white'
                          }`}
                        >
                          {player.name}
                        </p>
                      )}
                      <p className={`text-xs px-1.5 ${isBingo ? 'text-slate-600' : 'text-slate-400'}`}>
                        {isTheFloor
                          ? `Contestant #${idx + 1} · Stage Ready`
                          : isBingo && session.bingo?.playerCards[player.id]
                            ? `Card ${session.bingo.playerCards[player.id].code} · ${
                                player.connected ? 'Ready' : 'Reconnecting'
                              }`
                            : session.mode === 'family_feud'
                              ? player.team === 'A'
                                ? session.teamNames.A
                                : player.team === 'B'
                                  ? session.teamNames.B
                                  : 'Unassigned'
                            : session.mode === 'smarter_5th_grader'
                              ? player.connected
                                ? 'Seated · 1 Cheat Ready'
                                : 'Reconnecting'
                              : session.mode === 'mafia_werewolf'
                                ? player.connected
                                  ? 'Ready · Role Hidden'
                                  : 'Reconnecting'
                                : session.mode === 'scattergories'
                                  ? player.connected
                                    ? 'Clipboard Ready'
                                    : 'Reconnecting'
                                  : player.connected
                                    ? 'Ready on buzzer'
                                    : 'Reconnecting'}
                      </p>
                    </div>

                    {isHost && (
                      <div className="flex items-center gap-1 shrink-0">
                        {session.mode === 'family_feud' && onAssignTeam && (
                          <>
                            <button
                              type="button"
                              onClick={() => onAssignTeam(player.id, 'A')}
                              className={`rounded px-2 py-1 text-xs font-bold transition-colors ${
                                player.team === 'A'
                                  ? 'bg-amber-400 text-slate-950'
                                  : 'bg-slate-800 text-slate-400 hover:text-white'
                              }`}
                            >
                              A
                            </button>
                            <button
                              type="button"
                              onClick={() => onAssignTeam(player.id, 'B')}
                              className={`rounded px-2 py-1 text-xs font-bold transition-colors ${
                                player.team === 'B'
                                  ? 'bg-emerald-500 text-slate-950'
                                  : 'bg-slate-800 text-slate-400 hover:text-white'
                              }`}
                            >
                              B
                            </button>
                          </>
                        )}
                        {onKickPlayer && (
                          <button
                            type="button"
                            onClick={() => onKickPlayer(player.id)}
                            className={`rounded p-1.5 transition-colors cursor-pointer ${
                              isBingo
                                ? 'text-slate-500 hover:bg-rose-100 hover:text-rose-700'
                                : 'text-slate-500 hover:bg-rose-500/15 hover:text-rose-400'
                            }`}
                            title="Remove contestant"
                          >
                            <UserMinus className="h-4 w-4" />
                          </button>
                        )}
                      </div>
                    )}
                  </div>
                ))}
              </div>
            )}
          </div>

          {isHost && onCloseSession && (
            <div
              className={`border-t pt-4 flex flex-wrap items-center justify-between gap-3 ${
                isBingo ? 'border-sky-200' : 'border-slate-800'
              }`}
            >
              <p className={`text-xs ${isBingo ? 'text-slate-600' : 'text-slate-400'}`}>
                Need to switch games or cancel this room?
              </p>
              {!confirmClose ? (
                <button
                  type="button"
                  onClick={() => setConfirmClose(true)}
                  className={`flex items-center gap-1.5 rounded-lg border px-3.5 py-2 text-xs font-semibold transition-colors whitespace-nowrap cursor-pointer ${
                    isBingo
                      ? 'border-rose-300 bg-rose-50 text-rose-800 hover:bg-rose-100'
                      : 'border-rose-500/40 bg-rose-500/10 text-rose-300 hover:bg-rose-500/20'
                  }`}
                >
                  <DoorClosed className="h-4 w-4" />
                  Close Active Session
                </button>
              ) : (
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => setConfirmClose(false)}
                    className={`rounded-lg border px-3 py-1.5 text-xs ${
                      isBingo
                        ? 'border-sky-300 text-slate-700 hover:bg-sky-50'
                        : 'border-slate-700 text-slate-300 hover:bg-slate-800'
                    }`}
                  >
                    Cancel
                  </button>
                  <button
                    type="button"
                    onClick={onCloseSession}
                    className="rounded-lg bg-rose-600 px-3.5 py-1.5 text-xs font-bold text-white hover:bg-rose-500 transition-colors whitespace-nowrap cursor-pointer"
                  >
                    Confirm Close &amp; Clear PIN
                  </button>
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
