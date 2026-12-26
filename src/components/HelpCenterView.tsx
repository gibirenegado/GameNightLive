import React from 'react';
import { HelpCircle, Lock, Play, Sparkles, Tv, Zap } from 'lucide-react';
import type { GameMode } from '../types';

interface HelpCenterViewProps {
  onOpenHowToPlay: (mode: GameMode) => void;
}

export const HelpCenterView: React.FC<HelpCenterViewProps> = ({ onOpenHowToPlay }) => {
  return (
    <div className="mx-auto max-w-5xl px-4 sm:px-6 lg:px-8 py-8 space-y-8">
      <div className="border-b border-slate-800/80 pb-6 flex flex-wrap items-end justify-between gap-4">
        <div className="space-y-1">
          <h1 className="font-display text-3xl font-bold text-white">Help Center</h1>
          <p className="text-sm text-slate-400">
            Quick setup guides for Hosts, Projector displays, and mobile contestant buzzers.
          </p>
        </div>

        <div className="flex flex-wrap gap-2.5">
          <button
            type="button"
            onClick={() => onOpenHowToPlay('jeopardy')}
            className="flex items-center gap-2 rounded-lg bg-amber-400 px-4 py-2 text-xs font-bold text-slate-950 hover:bg-amber-300 transition-colors"
          >
            <Play className="h-3.5 w-3.5 fill-current" />
            Jeopardy Walkthrough
          </button>
          <button
            type="button"
            onClick={() => onOpenHowToPlay('family_feud')}
            className="flex items-center gap-2 rounded-lg border border-slate-700 bg-slate-900 px-4 py-2 text-xs font-semibold text-white hover:bg-slate-800 transition-colors"
          >
            <Play className="h-3.5 w-3.5 fill-current text-emerald-400" />
            Family Feud Walkthrough
          </button>
          <button
            type="button"
            onClick={() => onOpenHowToPlay('millionaire')}
            className="flex items-center gap-2 rounded-lg border border-slate-700 bg-slate-900 px-4 py-2 text-xs font-semibold text-white hover:bg-slate-800 transition-colors"
          >
            <Play className="h-3.5 w-3.5 fill-current text-blue-400" />
            Who Wants to Be a Millionaire Walkthrough
          </button>
          <button
            type="button"
            onClick={() => onOpenHowToPlay('the_floor')}
            className="flex items-center gap-2 rounded-lg border border-slate-700 bg-slate-900 px-4 py-2 text-xs font-semibold text-white hover:bg-slate-800 transition-colors"
          >
            <Play className="h-3.5 w-3.5 fill-current text-cyan-400" />
            The Floor Walkthrough
          </button>
          <button
            type="button"
            onClick={() => onOpenHowToPlay('bingo')}
            className="flex items-center gap-2 rounded-lg border border-slate-700 bg-slate-900 px-4 py-2 text-xs font-semibold text-white hover:bg-slate-800 transition-colors"
          >
            <Play className="h-3.5 w-3.5 fill-current text-rose-400" />
            Bingo Walkthrough
          </button>
          <button
            type="button"
            onClick={() => onOpenHowToPlay('deal_or_no_deal')}
            className="flex items-center gap-2 rounded-lg border border-slate-700 bg-slate-900 px-4 py-2 text-xs font-semibold text-white hover:bg-slate-800 transition-colors"
          >
            <Play className="h-3.5 w-3.5 fill-current text-amber-400" />
            Deal or No Deal Walkthrough
          </button>
          <button
            type="button"
            onClick={() => onOpenHowToPlay('smarter_5th_grader')}
            className="flex items-center gap-2 rounded-lg border border-slate-700 bg-slate-900 px-4 py-2 text-xs font-semibold text-white hover:bg-slate-800 transition-colors"
          >
            <Play className="h-3.5 w-3.5 fill-current text-emerald-400" />
            5th Grader? Walkthrough
          </button>
          <button
            type="button"
            onClick={() => onOpenHowToPlay('mafia_werewolf')}
            className="flex items-center gap-2 rounded-lg border border-slate-700 bg-slate-900 px-4 py-2 text-xs font-semibold text-white hover:bg-slate-800 transition-colors"
          >
            <Play className="h-3.5 w-3.5 fill-current text-rose-400" />
            Mafia &amp; Werewolf Walkthrough
          </button>
          <button
            type="button"
            onClick={() => onOpenHowToPlay('scattergories')}
            className="flex items-center gap-2 rounded-lg border border-slate-700 bg-slate-900 px-4 py-2 text-xs font-semibold text-white hover:bg-slate-800 transition-colors"
          >
            <Play className="h-3.5 w-3.5 fill-current text-amber-300" />
            Scattergories Walkthrough
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="rounded-xl border border-slate-800 bg-slate-900 p-6 space-y-3">
          <div className="flex items-center gap-2.5 text-amber-400">
            <Tv className="h-5 w-5" />
            <h2 className="font-display text-lg font-bold text-white">
              Dual-Screen Projector Mode
            </h2>
          </div>
          <p className="text-sm text-slate-300 leading-relaxed">
            Open Projector Mode from the Lobby or top bar on a secondary display or TV. Projector
            Mode connects via <code className="text-amber-300">?mode=projector&amp;pin=XXXXXX</code>{' '}
            and automatically hides private answer keys, Daily Double locations, and unrevealed
            Family Feud survey tiles until you reveal them.
          </p>
        </div>

        <div className="rounded-xl border border-slate-800 bg-slate-900 p-6 space-y-3">
          <div className="flex items-center gap-2.5 text-emerald-400">
            <Zap className="h-5 w-5" />
            <h2 className="font-display text-lg font-bold text-white">
              Wireless Phone Buzzers
            </h2>
          </div>
          <p className="text-sm text-slate-300 leading-relaxed">
            Contestants scan the Lobby QR code (which auto-fills <code className="text-amber-300">?pin=XXXXXX</code>)
            or enter the 6-digit PIN on the Home page. The server arbitrates buzz timestamps so the
            fastest tap locks the buzzer first for both Jeopardy clues and Family Feud Face-Offs.
          </p>
        </div>

        <div className="rounded-xl border border-slate-800 bg-slate-900 p-6 space-y-3">
          <div className="flex items-center gap-2.5 text-amber-400">
            <Sparkles className="h-5 w-5" />
            <h2 className="font-display text-lg font-bold text-white">
              AI Board &amp; Survey Generator
            </h2>
          </div>
          <p className="text-sm text-slate-300 leading-relaxed">
            Use the AI Generator in Dashboard &amp; Library to build complete Jeopardy categories,
            Family Feud survey packs, Who Wants to Be a Millionaire ladders, or The Floor grids on
            any topic. Click Minimize to collapse the generator into a floating bottom-right status
            pill while you browse.
          </p>
        </div>

        <div className="rounded-xl border border-slate-800 bg-slate-900 p-6 space-y-3">
          <div className="flex items-center gap-2.5 text-amber-400">
            <Lock className="h-5 w-5" />
            <h2 className="font-display text-lg font-bold text-white">
              Game Locks &amp; Match History
            </h2>
          </div>
          <p className="text-sm text-slate-300 leading-relaxed">
            Protect custom games with an optional 4-digit pincode in the Game Editor. Locked games
            display a PIN badge and require the original pincode (or admin override) to edit or
            delete. Completed games are saved to History for Excel (.xlsx) and PDF export.
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="rounded-xl border border-slate-800 bg-slate-900/70 p-6 flex items-start gap-4">
          <HelpCircle className="h-6 w-6 text-amber-400 shrink-0 mt-0.5" />
          <div className="space-y-1">
            <h3 className="font-display text-base font-bold text-white">
              Who Wants to Be a Millionaire Lifelines &amp; Audience Voting
            </h3>
            <p className="text-sm text-slate-400">
              In Who Wants to Be a Millionaire, trigger Fastest Finger First to pick the Hot Seat
              contestant. When Ask the Audience is activated, every other connected contestant phone
              unlocks live A–D voting buttons that stream straight to the stage bar chart!
            </p>
          </div>
        </div>

        <div className="rounded-xl border border-slate-800 bg-slate-900/70 p-6 flex items-start gap-4">
          <HelpCircle className="h-6 w-6 text-cyan-400 shrink-0 mt-0.5" />
          <div className="space-y-1">
            <h3 className="font-display text-base font-bold text-white">
              The Floor 45s Duel Clocks &amp; Host Player Setup
            </h3>
            <p className="text-sm text-slate-400">
              In The Floor, no phone join is required—just type player names before starting the
              show. Pick any territory category and duel head-to-head naming pictures on a
              changeable 45-second clock where correct answers switch turns immediately and passing
              costs a 3-second penalty. First clock to hit 0.0s is eliminated!
            </p>
          </div>
        </div>

        <div className="rounded-xl border border-slate-800 bg-slate-900/70 p-6 flex items-start gap-4">
          <HelpCircle className="h-6 w-6 text-rose-400 shrink-0 mt-0.5" />
          <div className="space-y-1">
            <h3 className="font-display text-base font-bold text-white">
              3D Roulette Bingo · Unique Card Codes &amp; False Bingo Penalty
            </h3>
            <p className="text-sm text-slate-400">
              In Bingo (Standard, Speed 30 Sprint, Lucky 90 Grand Hall, or Golden Ball Jackpot),
              every phone receives a guaranteed unique card with a shareable Card Code to replay
              anytime. Cards lock once a round starts until the round ends. Every ball spun from
              the 3D roulette stays visible on screen; players tap matching numbers manually on
              their phone and press BINGO! when complete—calling Bingo too early unmarks one random
              correct number as a penalty. Every round ends with a Closeness Ranking leaderboard.
            </p>
          </div>
        </div>

        <div className="rounded-xl border border-slate-800 bg-slate-900/70 p-6 flex items-start gap-4">
          <HelpCircle className="h-6 w-6 text-amber-400 shrink-0 mt-0.5" />
          <div className="space-y-1">
            <h3 className="font-display text-base font-bold text-white">
              Deal or No Deal · Original, The Syndicate &amp; Briefcase Battle
            </h3>
            <p className="text-sm text-slate-400">
              Play Solo Original (personal briefcase + Keep/Swap finale), The Syndicate Co-Op
              (group Lucky Case, rotating pickers, secret 15s Deal votes, Team Captain tie-breaker,
              and secret Side-Bet bonus), or Briefcase Battle (2–8 players claim unique secret
              cases, receive private Banker offers, and taking a Deal publicly opens your case!).
            </p>
          </div>
        </div>

        <div className="rounded-xl border border-slate-800 bg-slate-900/70 p-6 flex items-start gap-4">
          <HelpCircle className="h-6 w-6 text-emerald-400 shrink-0 mt-0.5" />
          <div className="space-y-1">
            <h3 className="font-display text-base font-bold text-white">
              Are You Smarter Than a 5th Grader? · Grade-by-Grade Voting &amp; 1x Cheat
            </h3>
            <p className="text-sm text-slate-400">
              Advance grade by grade from 1st through 5th Grade (2 questions per grade, 100–300 pts).
              Before each question, the Host projects 4 random categories and surviving players vote on
              their phones while the Host sees the private answer key and controls reveals. One wrong answer
              or timeout drops a player out; each grade finishes with a Survivors celebration screen before
              advancing toward the 500-pt 6th Grade Final (no Cheat allowed).
            </p>
          </div>
        </div>

        <div className="rounded-xl border border-slate-800 bg-slate-900/70 p-6 flex items-start gap-4">
          <HelpCircle className="h-6 w-6 text-rose-400 shrink-0 mt-0.5" />
          <div className="space-y-1">
            <h3 className="font-display text-base font-bold text-white">
              Mafia &amp; Werewolf · AI Voice Moderator &amp; Secret Phone Roles
            </h3>
            <p className="text-sm text-slate-400">
              Switch seamlessly between Mafia Noir and Werewolf Village with 5 to 20+ players. Secret
              roles deal privately to phones while an AI voice moderator guides Sleep, Mafia targets,
              Doctor saves, Detective investigations, and Vigilante shots before live Day Discussion
              and secret-ballot tie-breaker voting!
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};
