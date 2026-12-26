import React, { useState } from 'react';
import {
  ArrowRight,
  Briefcase,
  CircleDot,
  Crown,
  Dices,
  GraduationCap,
  HelpCircle,
  Layers,
  Moon,
  Swords,
  Tv,
  Users,
  Zap,
} from 'lucide-react';
import type { GameMode, GameTemplate } from '../types';

interface HomeViewProps {
  initialPin: string;
  joining: boolean;
  joinError: string | null;
  games: GameTemplate[];
  onJoinWithPin: (pin: string, name: string) => void;
  onSelectGameDashboard: (mode: GameMode) => void;
  onOpenHowToPlay: (mode: GameMode) => void;
}

const GAME_CATALOG: {
  id: GameMode;
  label: string;
  tagline: string;
  description: string;
  accentBorder: string;
  accentText: string;
  buttonBg: string;
  icon: React.ComponentType<{ className?: string }>;
}[] = [
  {
    id: 'jeopardy',
    label: 'Jeopardy',
    tagline: 'Trivia Boards · Daily Doubles · Timed Steals',
    description:
      'Configurable clue categories from ₱200 to ₱1,000, wireless first-buzz phone locks, secret wagers, and AI trivia generation.',
    accentBorder: 'hover:border-amber-400/60',
    accentText: 'text-amber-400',
    buttonBg: 'bg-amber-400 text-slate-950 hover:bg-amber-300',
    icon: Tv,
  },
  {
    id: 'family_feud',
    label: 'Family Feud',
    tagline: 'Face-Off Buzzers · 3 Strikes · Fast Money',
    description:
      'Team survey showdowns with 3D flipping tiles, audience-safe projector hiding, giant X strikes, steal pots, and Fast Money finale.',
    accentBorder: 'hover:border-emerald-400/60',
    accentText: 'text-emerald-400',
    buttonBg: 'bg-emerald-500 text-slate-950 hover:bg-emerald-400',
    icon: Layers,
  },
  {
    id: 'millionaire',
    label: 'Who Wants to Be a Millionaire',
    tagline: '15-Tier ₱1,000,000 Ladder · 3 Lifelines',
    description:
      'Climb 15 progressive questions with Q5 & Q10 Safe Havens, 50:50, Phone a Friend, live Ask the Audience phone polls, and Fastest Finger.',
    accentBorder: 'hover:border-blue-400/60',
    accentText: 'text-blue-400',
    buttonBg: 'bg-blue-500 text-white hover:bg-blue-400',
    icon: Crown,
  },
  {
    id: 'the_floor',
    label: 'The Floor',
    tagline: '45s Head-to-Head Clock · 12+ Picture Categories',
    description:
      'No phones required—contestants look at pictures and say what they are in rapid-fire 45s duels where passing costs 3 seconds.',
    accentBorder: 'hover:border-cyan-400/60',
    accentText: 'text-cyan-400',
    buttonBg: 'bg-cyan-400 text-slate-950 hover:bg-cyan-300',
    icon: Swords,
  },
  {
    id: 'bingo',
    label: 'Bingo',
    tagline: '3D Roulette · Custom Round Patterns · Card Codes',
    description:
      'Play Standard Bingo, Speed 30 Sprint, Lucky 90 Hall, or Golden Ball Jackpot with unique phone cards, manual daubing, and closeness rankings.',
    accentBorder: 'hover:border-rose-400/60',
    accentText: 'text-rose-400',
    buttonBg: 'bg-rose-500 text-white hover:bg-rose-400',
    icon: CircleDot,
  },
  {
    id: 'deal_or_no_deal',
    label: 'Deal or No Deal',
    tagline: '26 Briefcases · Banker Offers · Syndicate & Battle',
    description:
      'Play Original Solo, The Syndicate Co-Op Team Vote, or Briefcase Battle Head-to-Head with suspenseful case reveals and ringing Banker offers.',
    accentBorder: 'hover:border-amber-400/60',
    accentText: 'text-amber-400',
    buttonBg: 'bg-amber-400 text-slate-950 hover:bg-amber-300',
    icon: Briefcase,
  },
  {
    id: 'smarter_5th_grader',
    label: 'Are You Smarter Than a 5th Grader?',
    tagline: 'Classroom · Agriculture · Philippines Challenges',
    description:
      'Play Classroom, Agriculture, or Philippines challenges one grade at a time! Vote across 4 random categories per question, survive sudden death, and reach the 6th Grade Final.',
    accentBorder: 'hover:border-emerald-400/60',
    accentText: 'text-emerald-400',
    buttonBg: 'bg-emerald-500 text-slate-950 hover:bg-emerald-400',
    icon: GraduationCap,
  },
  {
    id: 'mafia_werewolf',
    label: 'Mafia & Werewolf',
    tagline: '5–20+ Players · AI Voice Moderator · Night & Day Voting',
    description:
      'Hidden-role social deduction with Mafia Noir & Werewolf Village themes, sequential AI voice night narration, Doctor & Detective phone turns, and secret ballot runoffs.',
    accentBorder: 'hover:border-rose-500/60',
    accentText: 'text-rose-400',
    buttonBg: 'bg-rose-500 text-white hover:bg-rose-400',
    icon: Moon,
  },
  {
    id: 'scattergories',
    label: 'Scattergories',
    tagline: '20-Sided Letter Die · Auto-Duplicates · Group Voting',
    description:
      'Race the clock on phone clipboards across 10 or 12 categories with a giant rolling letter die, auto-duplicate cancellation, 10s challenge votes, and Alliteration Bonuses.',
    accentBorder: 'hover:border-amber-400/60',
    accentText: 'text-amber-300',
    buttonBg: 'bg-amber-400 text-slate-950 hover:bg-amber-300',
    icon: Dices,
  },
];

export const HomeView: React.FC<HomeViewProps> = ({
  initialPin,
  joining,
  joinError,
  games,
  onJoinWithPin,
  onSelectGameDashboard,
  onOpenHowToPlay,
}) => {
  const [pin, setPin] = useState(initialPin);
  const [name, setName] = useState('');

  const handleJoin = (e: React.FormEvent) => {
    e.preventDefault();
    if (!pin.trim() || !name.trim()) return;
    onJoinWithPin(pin.trim(), name.trim());
  };

  return (
    <div className="space-y-14 pb-16">
      {/* Broadcast Stage Hero */}
      <section className="relative overflow-hidden border-b border-slate-800/80 bg-slate-950">
        <div className="absolute inset-0">
          <img
            src="/src/assets/images/broadcast_studio_stage_1796304075356.jpg"
            alt="Live game show broadcast stage"
            referrerPolicy="no-referrer"
            className="h-full w-full object-cover opacity-35"
          />
          <div className="absolute inset-0 bg-gradient-to-r from-slate-950 via-slate-950/90 to-slate-950/70" />
        </div>

        <div className="relative mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-14 lg:py-18">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
            {/* Left Copy */}
            <div className="lg:col-span-7 space-y-6">
              <h1 className="font-display text-4xl sm:text-5xl lg:text-6xl font-extrabold tracking-tight text-white leading-[1.08] text-balance">
                Pick Your Game Show &amp; Launch Live in Seconds.
              </h1>

              <div className="flex flex-wrap items-center gap-4 pt-1">
                <a
                  href="#choose-game"
                  className="inline-flex items-center gap-2 rounded-lg bg-amber-400 px-6 py-3.5 text-base font-bold text-slate-950 hover:bg-amber-300 transition-colors whitespace-nowrap"
                >
                  Choose a Game to Host
                  <ArrowRight className="h-5 w-5" />
                </a>
                <button
                  type="button"
                  onClick={() => onOpenHowToPlay('bingo')}
                  className="inline-flex items-center gap-2 rounded-lg border border-slate-700 bg-slate-900/90 px-5 py-3.5 text-sm font-semibold text-slate-100 hover:bg-slate-800 transition-colors whitespace-nowrap cursor-pointer"
                >
                  <HelpCircle className="h-4 w-4 text-amber-400" />
                  How to Play Guides
                </button>
              </div>
            </div>

            {/* Right Join with PIN Panel */}
            <div className="lg:col-span-5">
              <div className="rounded-xl border border-slate-800 bg-slate-900/95 p-6 sm:p-8 shadow-2xl">
                <h2 className="font-display text-2xl font-bold text-white">Join a Live Show</h2>
                <p className="mt-1 text-sm text-slate-400">
                  Enter the 6-digit Game PIN shown on the host screen or scan the lobby QR code.
                </p>

                <form onSubmit={handleJoin} className="mt-6 space-y-4">
                  <div>
                    <label className="block text-xs font-medium text-slate-300 mb-1.5">
                      6-Digit Game PIN
                    </label>
                    <input
                      type="text"
                      inputMode="numeric"
                      maxLength={6}
                      required
                      value={pin}
                      onChange={(e) => setPin(e.target.value.replace(/\D/g, '').slice(0, 6))}
                      placeholder="000000"
                      className="w-full rounded-lg border border-slate-700 bg-slate-950 px-4 py-3 font-mono-num text-2xl font-bold tracking-[0.25em] text-amber-300 placeholder:text-slate-600 focus:border-amber-400 focus:outline-none"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-medium text-slate-300 mb-1.5">
                      Your Display Name
                    </label>
                    <input
                      type="text"
                      maxLength={28}
                      required
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      placeholder="Enter your contestant name"
                      className="w-full rounded-lg border border-slate-700 bg-slate-950 px-4 py-3 text-base text-white placeholder:text-slate-500 focus:border-amber-400 focus:outline-none"
                    />
                  </div>

                  {joinError && (
                    <div className="rounded-lg border border-rose-500/30 bg-rose-500/10 px-4 py-2.5 text-sm text-rose-300">
                      {joinError}
                    </div>
                  )}

                  <button
                    type="submit"
                    disabled={joining || pin.length !== 6 || !name.trim()}
                    className="w-full rounded-lg bg-emerald-500 px-5 py-3.5 text-base font-bold text-slate-950 hover:bg-emerald-400 disabled:opacity-50 transition-colors cursor-pointer"
                  >
                    {joining ? 'Connecting to Stage...' : 'Join Game Room'}
                  </button>
                </form>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Choose What Game to Play -> Redirects to Dedicated Per-Game Dashboard & Library */}
      <section id="choose-game" className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 space-y-8">
        <div className="space-y-1.5">
          <h2 className="font-display text-2xl sm:text-3xl font-bold text-white">
            What Game Would You Like to Play?
          </h2>
          <p className="text-sm sm:text-base text-slate-400">
            Select any game show below to enter its own dedicated Dashboard &amp; Game Library.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {GAME_CATALOG.map((item) => {
            const Icon = item.icon;
            const showCount = games.filter((g) => g.mode === item.id).length;

            return (
              <div
                key={item.id}
                className={`group flex flex-col justify-between rounded-2xl border border-slate-800 bg-slate-900/90 p-6 transition-all ${item.accentBorder} hover:-translate-y-0.5 hover:bg-slate-900 shadow-lg`}
              >
                <div className="space-y-4">
                  <div className="flex items-center justify-between gap-3">
                    <div className="flex h-11 w-11 items-center justify-center rounded-xl border border-slate-800 bg-slate-950">
                      <Icon className={`h-5 w-5 ${item.accentText}`} />
                    </div>
                    <span className="font-mono-num text-xs font-semibold text-slate-400">
                      {showCount} {showCount === 1 ? 'Show Ready' : 'Shows Ready'}
                    </span>
                  </div>

                  <div className="space-y-1.5">
                    <h3 className="font-display text-2xl font-extrabold text-white">
                      {item.label}
                    </h3>
                    <p className={`text-xs font-semibold ${item.accentText}`}>{item.tagline}</p>
                  </div>

                  <p className="text-sm text-slate-300 leading-relaxed">{item.description}</p>
                </div>

                <div className="mt-6 pt-4 border-t border-slate-800/80 flex items-center gap-2.5">
                  <button
                    type="button"
                    onClick={() => onSelectGameDashboard(item.id)}
                    className={`flex-1 inline-flex items-center justify-center gap-2 rounded-xl px-4 py-3 text-sm font-bold transition-colors cursor-pointer ${item.buttonBg}`}
                  >
                    Open Dashboard &amp; Library
                    <ArrowRight className="h-4 w-4" />
                  </button>
                  <button
                    type="button"
                    onClick={() => onOpenHowToPlay(item.id)}
                    title={`How to Play ${item.label}`}
                    aria-label={`How to Play ${item.label}`}
                    className="rounded-xl border border-slate-700 bg-slate-950 p-3 text-slate-300 hover:bg-slate-800 hover:text-white transition-colors cursor-pointer"
                  >
                    <HelpCircle className="h-4 w-4" />
                  </button>
                </div>
              </div>
            );
          })}
        </div>

        {/* Platform Capabilities Strip */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-6 pt-4">
          <div className="flex items-start gap-3.5">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-slate-900 border border-slate-800 text-amber-400">
              <Zap className="h-5 w-5" />
            </div>
            <div>
              <h4 className="font-display text-base font-bold text-white">Wireless Phone Play</h4>
              <p className="mt-1 text-sm text-slate-400">
                Players scan the QR code or enter the 6-digit PIN for buzzers, polls, and live Bingo cards.
              </p>
            </div>
          </div>

          <div className="flex items-start gap-3.5">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-slate-900 border border-slate-800 text-amber-400">
              <Tv className="h-5 w-5" />
            </div>
            <div>
              <h4 className="font-display text-base font-bold text-white">Audience-Safe Projector</h4>
              <p className="mt-1 text-sm text-slate-400">
                Open Projector Mode on a TV or projector while keeping answer keys private on your host device.
              </p>
            </div>
          </div>

          <div className="flex items-start gap-3.5">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-slate-900 border border-slate-800 text-amber-400">
              <Users className="h-5 w-5" />
            </div>
            <div>
              <h4 className="font-display text-base font-bold text-white">Built-In SFX &amp; Exports</h4>
              <p className="mt-1 text-sm text-slate-400">
                Web Audio buzzers, roulette spins, applause, confetti, winners podium, and Excel/PDF reports.
              </p>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
};
