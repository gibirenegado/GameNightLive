import React, { useState } from 'react';
import {
  ArrowLeft,
  Briefcase,
  CircleDot,
  Copy,
  Crown,
  Dices,
  Edit3,
  GraduationCap,
  HelpCircle,
  Layers,
  Lock,
  Moon,
  Play,
  Plus,
  Search,
  Sparkles,
  Swords,
  Trash2,
  Trophy,
  Tv,
} from 'lucide-react';
import type { GameMode, GameTemplate, MatchHistoryRecord } from '../types';
import { BINGO_VARIANTS, getBingoPatternMeta } from '../utils/bingo';
import { DOND_VARIANTS } from '../utils/dond';
import { SCATTERGORIES_PACK_META } from '../data/scattergoriesCategories';
import { SMARTER_5TH_PACK_META } from '../data/smarterThan5thGraderQuestions';
import { formatPeso, formatPoints } from '../utils/format';

interface LibraryViewProps {
  mode: GameMode;
  games: GameTemplate[];
  history: MatchHistoryRecord[];
  loading: boolean;
  error?: string | null;
  onRetry?: () => void;
  onChooseAnotherGame: () => void;
  onHostGame: (game: GameTemplate) => void;
  onCreateNew: (mode: GameMode) => void;
  onOpenAiGenerator: (mode: GameMode) => void;
  onOpenHowToPlay: (mode: GameMode) => void;
  onRequestEdit: (game: GameTemplate) => void;
  onDuplicate: (game: GameTemplate) => void;
  onRequestDelete: (game: GameTemplate) => void;
}

const GAME_DASHBOARD_META: Record<
  GameMode,
  {
    label: string;
    subtitle: string;
    createLabel: string;
    accentText: string;
    accentBorder: string;
    supportsAi: boolean;
    icon: React.ComponentType<{ className?: string }>;
  }
> = {
  jeopardy: {
    label: 'Jeopardy',
    subtitle: 'Manage Jeopardy boards, clues, Daily Doubles, steal timers, or generate custom packs with AI.',
    createLabel: 'New Jeopardy Board',
    accentText: 'text-amber-300',
    accentBorder: 'border-amber-400/30',
    supportsAi: true,
    icon: Tv,
  },
  family_feud: {
    label: 'Family Feud',
    subtitle: 'Manage team survey boards, multipliers, Fast Money bonus prompts, or generate surveys with AI.',
    createLabel: 'New Family Feud Show',
    accentText: 'text-emerald-300',
    accentBorder: 'border-emerald-400/30',
    supportsAi: true,
    icon: Layers,
  },
  millionaire: {
    label: 'Who Wants to Be a Millionaire',
    subtitle: 'Configure 15-tier ₱1,000,000 ladders, Safe Havens, and lifeline timers.',
    createLabel: 'New Millionaire Ladder',
    accentText: 'text-blue-300',
    accentBorder: 'border-blue-400/30',
    supportsAi: true,
    icon: Crown,
  },
  the_floor: {
    label: 'The Floor',
    subtitle: 'Organize picture categories, upload custom images, adjust duel clocks, or generate fresh picture categories.',
    createLabel: 'New The Floor Arena',
    accentText: 'text-cyan-300',
    accentBorder: 'border-cyan-400/30',
    supportsAi: true,
    icon: Swords,
  },
  bingo: {
    label: 'Bingo',
    subtitle:
      'Launch Standard Bingo, Speed 30 Sprint, Lucky 90 Grand Hall, or Golden Ball Jackpot—or build custom multi-round pattern sets.',
    createLabel: 'Create Custom Bingo Mode',
    accentText: 'text-rose-300',
    accentBorder: 'border-rose-400/30',
    supportsAi: false,
    icon: CircleDot,
  },
  deal_or_no_deal: {
    label: 'Deal or No Deal',
    subtitle:
      'Host Original Solo, The Syndicate Co-Op Team Mode, or Briefcase Battle Head-to-Head with custom ₱2,000,000 briefcase boards.',
    createLabel: 'Create Deal or No Deal Mode',
    accentText: 'text-amber-300',
    accentBorder: 'border-amber-400/30',
    supportsAi: false,
    icon: Briefcase,
  },
  smarter_5th_grader: {
    label: 'Are You Smarter Than a 5th Grader?',
    subtitle:
      'Host Classroom, Agriculture, or Philippines challenges across Grades 1–5 (with 4-category live phone voting) and the 500-pt 6th Grade Final.',
    createLabel: 'New Challenge Show',
    accentText: 'text-emerald-300',
    accentBorder: 'border-emerald-400/30',
    supportsAi: false,
    icon: GraduationCap,
  },
  mafia_werewolf: {
    label: 'Mafia & Werewolf',
    subtitle:
      'Configure Mafia Noir or Werewolf Village decks, AI voice narration, Doctor/Detective/Vigilante/Jester roles, and Day/Night timers.',
    createLabel: 'New Mafia / Werewolf Setup',
    accentText: 'text-rose-300',
    accentBorder: 'border-rose-500/30',
    supportsAi: false,
    icon: Moon,
  },
  scattergories: {
    label: 'Scattergories',
    subtitle:
      'Roll the 20-sided letter die, answer 10 or 12 categories on phone clipboards, auto-cancel duplicates, and vote on challenges live.',
    createLabel: 'New Scattergories Game',
    accentText: 'text-amber-300',
    accentBorder: 'border-amber-400/30',
    supportsAi: false,
    icon: Dices,
  },
};

export const LibraryView: React.FC<LibraryViewProps> = ({
  mode,
  games,
  history,
  loading,
  error,
  onRetry,
  onChooseAnotherGame,
  onHostGame,
  onCreateNew,
  onOpenAiGenerator,
  onOpenHowToPlay,
  onRequestEdit,
  onDuplicate,
  onRequestDelete,
}) => {
  const [search, setSearch] = useState('');

  const meta = GAME_DASHBOARD_META[mode];
  const ModeIcon = meta.icon;

  const modeGames = games.filter((g) => g.mode === mode);
  const modeHistory = history.filter((h) => h.mode === mode);
  const topPrize = modeHistory.reduce(
    (max, h) => Math.max(max, h.winnerScore || 0),
    0
  );
  const latestMatch = modeHistory[0] || null;

  const filteredGames = modeGames.filter((g) => {
    if (!search.trim()) return true;
    const q = search.toLowerCase();
    return (
      g.title.toLowerCase().includes(q) ||
      g.description.toLowerCase().includes(q)
    );
  });

  return (
    <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-8 space-y-8">
      {/* Top Bar with Choose Another Game */}
      <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 border-b border-slate-800/80 pb-6">
        <div className="space-y-3">
          <button
            type="button"
            onClick={onChooseAnotherGame}
            className="inline-flex items-center gap-2 rounded-lg border border-slate-700 bg-slate-900 px-3.5 py-2 text-xs font-bold text-slate-200 hover:bg-slate-800 hover:text-white transition-colors cursor-pointer"
          >
            <ArrowLeft className="h-3.5 w-3.5 text-amber-400" />
            Choose Another Game
          </button>

          <div className="flex items-center gap-3">
            <div className={`flex h-11 w-11 items-center justify-center rounded-xl border ${meta.accentBorder} bg-slate-900`}>
              <ModeIcon className={`h-5 w-5 ${meta.accentText}`} />
            </div>
            <div>
              <h1 className="font-display text-2xl sm:text-3xl font-extrabold tracking-tight text-white">
                {meta.label} · Dashboard &amp; Library
              </h1>
              <p className="text-sm text-slate-400">{meta.subtitle}</p>
            </div>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <button
            type="button"
            onClick={() => onOpenHowToPlay(mode)}
            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-700 bg-slate-900 px-3.5 py-2.5 text-xs font-semibold text-slate-200 hover:bg-slate-800 transition-colors cursor-pointer"
          >
            <HelpCircle className="h-4 w-4 text-amber-400" />
            Rules
          </button>

          {meta.supportsAi && (
            <button
              type="button"
              onClick={() => onOpenAiGenerator(mode)}
              className="flex items-center gap-2 rounded-lg bg-amber-400 px-4 py-2.5 text-sm font-bold text-slate-950 hover:bg-amber-300 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              <Sparkles className="h-4 w-4" />
              AI Generate
            </button>
          )}

          <button
            type="button"
            onClick={() => onCreateNew(mode)}
            className={`flex items-center gap-1.5 rounded-lg px-4 py-2.5 text-sm font-bold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
              meta.supportsAi
                ? 'border border-slate-700 bg-slate-900 text-white hover:bg-slate-800'
                : 'bg-amber-400 text-slate-950 hover:bg-amber-300'
            }`}
          >
            <Plus className={`h-4 w-4 ${meta.supportsAi ? meta.accentText : 'text-slate-950'}`} />
            {meta.createLabel}
          </button>
        </div>
      </div>

      {/* Dedicated Per-Game Dashboard KPIs */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="rounded-xl border border-slate-800 bg-slate-900/80 p-5">
          <p className="text-xs font-semibold uppercase tracking-wider text-slate-400">
            Available {meta.label} Modes
          </p>
          <p className={`mt-1.5 font-mono-num text-3xl font-black ${meta.accentText}`}>
            {modeGames.length}
          </p>
          <p className="mt-1 text-xs text-slate-500">
            Ready to launch with a 6-digit PIN
          </p>
        </div>

        <div className="rounded-xl border border-slate-800 bg-slate-900/80 p-5">
          <p className="text-xs font-semibold uppercase tracking-wider text-slate-400">
            Completed {meta.label} Matches
          </p>
          <p className="mt-1.5 font-mono-num text-3xl font-black text-white">
            {modeHistory.length}
          </p>
          <p className="mt-1 text-xs text-slate-500 truncate">
            {latestMatch
              ? `Latest winner: ${latestMatch.winnerName}`
              : 'No matches completed yet'}
          </p>
        </div>

        <div className="rounded-xl border border-slate-800 bg-slate-900/80 p-5 flex items-center justify-between gap-3">
          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-slate-400">
              {mode === 'family_feud' ||
              mode === 'smarter_5th_grader' ||
              mode === 'mafia_werewolf' ||
              mode === 'scattergories'
                ? 'Top Recorded Score'
                : 'Top Recorded Prize'}
            </p>
            <p className="mt-1.5 font-mono-num text-3xl font-black text-emerald-400">
              {mode === 'family_feud' ||
              mode === 'smarter_5th_grader' ||
              mode === 'mafia_werewolf' ||
              mode === 'scattergories'
                ? formatPoints(topPrize)
                : formatPeso(topPrize)}
            </p>
            <p className="mt-1 text-xs text-slate-500">
              {mode === 'family_feud'
                ? 'Highest single match team score'
                : mode === 'smarter_5th_grader'
                  ? 'Highest single match classroom score'
                  : mode === 'mafia_werewolf'
                    ? 'Highest single match survivor score'
                    : mode === 'scattergories'
                      ? 'Highest single match word score'
                      : 'Highest single match payout'}
            </p>
          </div>
          <Trophy className="h-8 w-8 text-amber-400/70 shrink-0" />
        </div>
      </div>

      {/* Search Bar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <h2 className="font-display text-xl font-bold text-white">
          {meta.label} Game Modes &amp; Shows ({filteredGames.length})
        </h2>

        <div className="relative w-full sm:w-80">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-500" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder={`Search ${meta.label} library...`}
            className="w-full rounded-lg border border-slate-800 bg-slate-900 pl-9 pr-4 py-2 text-sm text-white placeholder:text-slate-500 focus:border-amber-400 focus:outline-none"
          />
        </div>
      </div>

      {/* Game Grid */}
      {loading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {[1, 2, 3].map((n) => (
            <div
              key={n}
              className="h-56 animate-pulse rounded-xl border border-slate-800 bg-slate-900/60"
            />
          ))}
        </div>
      ) : error && games.length === 0 ? (
        <div className="rounded-xl border border-rose-500/40 bg-rose-950/30 p-8 text-center space-y-4">
          <p className="text-base font-bold text-rose-200">
            Could not load saved games from the server
          </p>
          <p className="mx-auto max-w-xl text-sm text-rose-100/80">{error}</p>
          {onRetry && (
            <div className="flex justify-center">
              <button
                type="button"
                onClick={onRetry}
                className="rounded-lg bg-amber-400 px-5 py-2.5 text-sm font-bold text-slate-950 hover:bg-amber-300 cursor-pointer"
              >
                Retry Loading Games
              </button>
            </div>
          )}
        </div>
      ) : filteredGames.length === 0 ? (
        <div className="rounded-xl border border-slate-800 bg-slate-900/60 p-12 text-center space-y-4">
          <p className="text-base font-medium text-slate-300">
            No {meta.label} games found{search.trim() ? ` matching "${search}"` : ''}.
          </p>
          <div className="flex justify-center gap-3">
            {meta.supportsAi && (
              <button
                type="button"
                onClick={() => onOpenAiGenerator(mode)}
                className="rounded-lg bg-amber-400 px-4 py-2 text-sm font-bold text-slate-950 hover:bg-amber-300 cursor-pointer"
              >
                Generate with AI
              </button>
            )}
            {search.trim() ? (
              <button
                type="button"
                onClick={() => setSearch('')}
                className="rounded-lg border border-slate-700 px-4 py-2 text-sm font-medium text-slate-300 hover:bg-slate-800 cursor-pointer"
              >
                Clear Search
              </button>
            ) : (
              <button
                type="button"
                onClick={() => onCreateNew(mode)}
                className="rounded-lg border border-slate-700 px-4 py-2 text-sm font-medium text-slate-300 hover:bg-slate-800 cursor-pointer"
              >
                {meta.createLabel}
              </button>
            )}
          </div>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredGames.map((game) => {
            let metaSummary = '';
            if (game.mode === 'jeopardy') {
              metaSummary = `${game.jeopardy?.categories.length || 0} Categories · ${
                game.jeopardy?.categories.reduce((acc, c) => acc + c.clues.length, 0) || 0
              } Clues`;
            } else if (game.mode === 'family_feud') {
              metaSummary = `${game.familyFeud?.rounds.length || 0} Survey Rounds${
                game.familyFeud?.settings.fastMoneyEnabled ? ' · Fast Money' : ''
              }`;
            } else if (game.mode === 'millionaire') {
              metaSummary = `${game.millionaire?.questions.length || 15} Questions · ₱1,000,000 Top Prize`;
            } else if (game.mode === 'the_floor') {
              metaSummary = `${game.theFloor?.categories.length || 0} Categories · ${
                game.theFloor?.settings.startingClockSec || 45
              }s Duel Clock`;
            } else if (game.mode === 'bingo') {
              const bSettings = game.bingo?.settings;
              const vMeta = bSettings
                ? BINGO_VARIANTS[bSettings.variant]
                : BINGO_VARIANTS.standard;
              const roundsCount = bSettings?.rounds.length || 3;
              const patternsPreview = (bSettings?.rounds || [])
                .slice(0, 3)
                .map((r) => getBingoPatternMeta(r.pattern).shortLabel)
                .join(' → ');
              metaSummary = `${vMeta.gridSize}×${vMeta.gridSize} · ${vMeta.maxNumber} Balls · ${roundsCount} Rounds${
                patternsPreview ? ` (${patternsPreview})` : ''
              }`;
            } else if (game.mode === 'deal_or_no_deal') {
              const dSettings = game.dealOrNoDeal?.settings;
              const vMeta = dSettings
                ? DOND_VARIANTS[dSettings.variant]
                : DOND_VARIANTS.original;
              const topCash = dSettings?.caseValues?.length
                ? Math.max(...dSettings.caseValues)
                : 2000000;
              metaSummary = `${vMeta.shortName} · 26 Cases · Top ${formatPeso(topCash)}`;
            } else if (game.mode === 'smarter_5th_grader') {
              const packId = game.smarter5th?.settings.pack || 'classroom';
              const packMeta =
                SMARTER_5TH_PACK_META[packId] || SMARTER_5TH_PACK_META.classroom;
              metaSummary = `${packMeta.shortLabel} · ${packMeta.questionCount} Qs · ${
                game.smarter5th?.settings.answerTimerSec || 20
              }s Timer`;
            } else if (game.mode === 'mafia_werewolf') {
              const ms = game.mafiaWerewolf?.settings;
              const themeLabel = ms?.theme === 'werewolf' ? 'Werewolf Village' : 'Mafia Noir';
              const evilLabel =
                ms?.mafiaCount && ms.mafiaCount > 0 ? `${ms.mafiaCount} Evil` : 'Auto Evil';
              metaSummary = `${themeLabel} · ${evilLabel} · ${Math.round(
                (ms?.discussionTimerSec || 180) / 60
              )}m Day`;
            } else if (game.mode === 'scattergories') {
              const ss = game.scattergories?.settings;
              const packLabel =
                SCATTERGORIES_PACK_META[ss?.categoryPack || 'classic_mix']?.shortLabel || 'Classic';
              metaSummary = `${packLabel} · ${ss?.totalRounds || 3} Rds · ${
                ss?.categoriesPerRound || 12
              } Qs · ${ss?.questionTimerSec || 20}s / Q`;
            }

            return (
              <div
                key={game.id}
                className="flex flex-col justify-between rounded-xl border border-slate-800 bg-slate-900/90 p-6 transition-colors hover:border-slate-700"
              >
                <div className="space-y-3">
                  <div className="flex items-center justify-between gap-2 text-xs text-slate-400">
                    <span className={`font-semibold ${meta.accentText}`}>{metaSummary}</span>
                    {game.hasLockPin && (
                      <span className="inline-flex items-center gap-1 rounded bg-slate-800 px-2 py-0.5 font-mono-num text-[11px] font-bold text-amber-400">
                        <Lock className="h-3 w-3" />
                        PIN
                      </span>
                    )}
                  </div>

                  <h3 className="font-display text-xl font-bold text-white leading-snug">
                    {game.title}
                  </h3>
                  <p className="text-sm text-slate-400 line-clamp-2">
                    {game.description || 'Ready for live multiplayer broadcast.'}
                  </p>
                </div>

                <div className="mt-6 pt-4 border-t border-slate-800/80 flex items-center justify-between gap-2">
                  <button
                    type="button"
                    onClick={() => onHostGame(game)}
                    className="flex items-center gap-2 rounded-lg bg-emerald-500 px-4 py-2 text-sm font-bold text-slate-950 hover:bg-emerald-400 transition-colors whitespace-nowrap cursor-pointer"
                  >
                    <Play className="h-4 w-4 fill-current" />
                    Host Live
                  </button>

                  <div className="flex items-center gap-1">
                    {!(game.isBuiltIn && (game.mode === 'bingo' || game.mode === 'deal_or_no_deal')) && (
                      <button
                        type="button"
                        onClick={() => onRequestEdit(game)}
                        className="rounded-lg p-2 text-slate-400 hover:bg-slate-800 hover:text-white transition-colors cursor-pointer"
                        title="Edit game"
                        aria-label={`Edit ${game.title}`}
                      >
                        <Edit3 className="h-4 w-4" />
                      </button>
                    )}
                    <button
                      type="button"
                      onClick={() => onDuplicate(game)}
                      className="rounded-lg p-2 text-slate-400 hover:bg-slate-800 hover:text-white transition-colors cursor-pointer"
                      title="Duplicate game"
                      aria-label={`Duplicate ${game.title}`}
                    >
                      <Copy className="h-4 w-4" />
                    </button>
                    {!game.isBuiltIn && (
                      <button
                        type="button"
                        onClick={() => onRequestDelete(game)}
                        className="rounded-lg p-2 text-slate-400 hover:bg-rose-500/15 hover:text-rose-400 transition-colors cursor-pointer"
                        title="Delete game"
                        aria-label={`Delete ${game.title}`}
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    )}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};
