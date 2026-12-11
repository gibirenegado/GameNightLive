import React, { useEffect, useState } from 'react';
import {
  Briefcase,
  CheckCircle2,
  Crown,
  Flag,
  Lock,
  PhoneCall,
  RefreshCw,
  Shield,
  Sparkles,
  Users,
  Volume2,
} from 'lucide-react';
import type { LiveSessionState } from '../types';
import { formatPeso } from '../utils/format';
import { DOND_VARIANTS } from '../utils/dond';
import { soundEngine } from '../utils/sound';
import { CountdownBadge } from './CountdownBadge';

interface DealOrNoDealArenaProps {
  session: LiveSessionState;
  isHost: boolean;
  isProjector?: boolean;
  onSelectActivePlayer?: (playerId: string) => void;
  onPickPersonalCase?: (caseNumber: number) => void;
  onLockSetup?: (forcedCaseNumber?: number) => void;
  onOpenCase?: (caseNumber: number) => void;
  onRespondOffer?: (choice: 'deal' | 'no_deal' | 'keep' | 'swap') => void;
  onResolveVotes?: () => void;
  onEndRound?: () => void;
  onEndGame?: () => void;
}

export const DealOrNoDealArena: React.FC<DealOrNoDealArenaProps> = ({
  session,
  isHost,
  isProjector = false,
  onSelectActivePlayer,
  onPickPersonalCase,
  onLockSetup,
  onOpenCase,
  onRespondOffer,
  onResolveVotes,
  onEndRound,
  onEndGame,
}) => {
  const d = session.dealOrNoDeal;
  const [offerRevealed, setOfferRevealed] = useState(false);
  const [ringStep, setRingStep] = useState<1 | 2 | 3>(1);

  useEffect(() => {
    if (!d || session.phase !== 'dond_offer') {
      setOfferRevealed(false);
      setRingStep(1);
      soundEngine.stopSpeech();
      return;
    }

    setOfferRevealed(false);
    setRingStep(1);

    const t2 = window.setTimeout(() => setRingStep(2), 850);
    const t3 = window.setTimeout(() => setRingStep(3), 1700);
    const tReveal = window.setTimeout(() => {
      setOfferRevealed(true);
      if (!isProjector && d.variant !== 'briefcase_battle' && d.bankerOffer !== null) {
        soundEngine.speakBankerOffer(d.bankerOffer);
      }
    }, 2450);

    return () => {
      window.clearTimeout(t2);
      window.clearTimeout(t3);
      window.clearTimeout(tReveal);
      soundEngine.stopSpeech();
    };
  }, [session.phase, d?.offerFlashNonce, d?.bankerOffer, d?.variant, isProjector]);

  if (!d) return null;

  const variantMeta = DOND_VARIANTS[d.variant];
  const leftLadder = d.ladder.slice(0, 13);
  const rightLadder = d.ladder.slice(13, 26);

  const unopenedCases = d.cases.filter((c) => !c.opened);
  const otherFinalCase =
    unopenedCases.find((c) => c.caseNumber !== d.personalCaseNumber) || null;

  const showSidePersonalCase =
    d.variant === 'original' &&
    d.personalCaseNumber !== null &&
    session.phase !== 'dond_setup';

  const gridCases = showSidePersonalCase
    ? d.cases.filter((c) => c.caseNumber !== d.personalCaseNumber)
    : d.cases;

  const isCaseOpeningNow =
    (session.phase === 'dond_opening' || session.phase === 'dond_final_reveal') &&
    d.openingCaseNumber !== null;

  const renderLadderColumn = (
    items: typeof d.ladder,
    side: 'low' | 'high'
  ) => (
    <div
      className={`flex flex-col justify-between ${
        isProjector ? 'gap-1 h-full' : 'gap-1.5'
      }`}
    >
      {items.map((tier, idx) => (
        <div
          key={`${side}_${idx}_${tier.amount}`}
          className={`flex items-center justify-between rounded-md border px-2.5 ${
            isProjector ? 'py-1 text-xs' : 'py-1.5 text-xs sm:text-sm'
          } font-mono-num font-bold transition-all ${
            !tier.remaining
              ? 'border-rose-950/70 bg-black/50 text-stone-600 line-through opacity-40'
              : side === 'low'
                ? 'border-sky-400/45 bg-[#0A2540]/90 text-sky-200 shadow-sm'
                : 'border-amber-400/60 bg-gradient-to-r from-amber-500/25 via-red-900/40 to-amber-600/20 text-amber-300 shadow-sm shadow-amber-500/15'
          }`}
        >
          <span className="truncate">{formatPeso(tier.amount)}</span>
          {tier.remaining && (
            <span
              className={`h-2 w-2 rounded-full shrink-0 ${
                side === 'low' ? 'bg-sky-400' : 'bg-amber-400'
              }`}
            />
          )}
        </div>
      ))}
    </div>
  );

  const canHostClickCase =
    isHost &&
    !isProjector &&
    ((session.phase === 'dond_setup' && d.variant === 'original') ||
      session.phase === 'dond_picking');

  const handleCaseClick = (caseNumber: number, opened: boolean, isPersonalOrLucky: boolean) => {
    if (!canHostClickCase || opened) return;
    if (session.phase === 'dond_setup' && d.variant === 'original') {
      onPickPersonalCase?.(caseNumber);
    } else if (session.phase === 'dond_picking') {
      if (isPersonalOrLucky) return;
      onOpenCase?.(caseNumber);
    }
  };

  const revealedVal = d.openingRevealedValue ?? 0;
  const isRevealedStage = d.openingStage === 'revealed';
  const isHighTierValue = revealedVal >= 100000;

  return (
    <div
      className={
        isProjector
          ? 'w-full h-full flex flex-col justify-between gap-2.5 min-h-0 overflow-hidden'
          : 'space-y-5'
      }
    >
      {/* Authentic Crimson & Gold Deal or No Deal Studio Header */}
      <div
        className={`rounded-xl border border-amber-500/35 bg-gradient-to-r from-[#1A080C] via-[#2B0C14] to-[#1A080C] shadow-lg shadow-black/40 flex flex-wrap items-center justify-between gap-3 shrink-0 ${
          isProjector ? 'px-4 py-2' : 'px-5 py-3.5'
        }`}
      >
        <div className="flex flex-wrap items-center gap-3 min-w-0">
          <div className="flex h-9 w-9 items-center justify-center rounded-lg border border-amber-400/50 bg-amber-400/20 text-amber-300 shrink-0">
            <Briefcase className="h-5 w-5" />
          </div>
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-2 text-xs text-amber-300 font-semibold">
              <span>{variantMeta.shortName}</span>
              <span aria-hidden="true">·</span>
              <span className="font-mono-num">Round {d.currentRoundIndex + 1}</span>
              <span aria-hidden="true">·</span>
              <span className="text-rose-100/80 font-mono-num">
                {unopenedCases.length}/26 Cases Remaining
              </span>
            </div>
            <h2
              className={`font-display font-extrabold text-white truncate ${
                isProjector ? 'text-lg' : 'text-xl'
              }`}
            >
              {session.phase === 'dond_setup'
                ? d.variant === 'original'
                  ? 'Select Personal Briefcase #1–26'
                  : d.variant === 'syndicate'
                    ? 'Syndicate Setup: Vote Lucky Case & Secret Side-Bets'
                    : 'Briefcase Battle Setup: Claim Secret Personal Cases'
                : session.phase === 'dond_picking'
                  ? `Open ${d.casesRemainingInRound} More ${
                      d.casesRemainingInRound === 1 ? 'Case' : 'Cases'
                    } This Round`
                  : session.phase === 'dond_opening'
                    ? `Opening Briefcase #${d.openingCaseNumber}...`
                    : session.phase === 'dond_offer'
                      ? 'BANKER CALLING — DEAL OR NO DEAL?'
                      : session.phase === 'dond_final_choice'
                        ? 'FINAL TWO — KEEP OR SWAP?'
                        : 'DRAMATIC PERSONAL CASE REVEAL!'}
            </h2>
          </div>
        </div>

        {/* Turn / Captain / Timer Strip */}
        <div className="flex flex-wrap items-center gap-3 shrink-0">
          {d.variant !== 'briefcase_battle' && d.personalCaseNumber !== null && (
            <div className="rounded-lg border border-amber-400/60 bg-amber-400/20 px-3 py-1.5 text-xs font-bold text-amber-200">
              {d.variant === 'syndicate' ? 'Lucky Case' : 'Your Case'}:{' '}
              <span className="font-mono-num text-amber-300 text-sm">
                #{d.personalCaseNumber}
              </span>
            </div>
          )}

          {d.activePlayerName && session.phase !== 'dond_offer' && (
            <div className="rounded-lg border border-emerald-500/45 bg-emerald-500/15 px-3 py-1.5 text-xs font-semibold text-emerald-200">
              Picker:{' '}
              <span className="font-bold text-white">{d.activePlayerName}</span>
            </div>
          )}

          {d.variant === 'syndicate' && d.teamCaptainPlayerName && (
            <div className="rounded-lg border border-sky-400/45 bg-sky-500/15 px-3 py-1.5 text-xs font-semibold text-sky-200 flex items-center gap-1.5">
              <Crown className="h-3.5 w-3.5 text-amber-300" />
              Captain: <span className="font-bold text-white">{d.teamCaptainPlayerName}</span>
            </div>
          )}

          {d.voteEndsAt && <CountdownBadge timerEndsAt={d.voteEndsAt} playTicks />}

          {isHost && !isProjector && (
            <div className="flex items-center gap-2">
              {onEndRound &&
                (session.phase === 'dond_picking' ||
                  session.phase === 'dond_offer' ||
                  session.phase === 'dond_final_choice') && (
                  <button
                    type="button"
                    onClick={onEndRound}
                    className="rounded-lg border border-amber-400/50 bg-amber-400/15 px-3 py-1.5 text-xs font-bold text-amber-300 hover:bg-amber-400/25 cursor-pointer"
                  >
                    End Round
                  </button>
                )}
              {onEndGame && (
                <button
                  type="button"
                  onClick={onEndGame}
                  className="inline-flex items-center gap-1.5 rounded-lg border border-rose-500/50 bg-rose-500/20 px-3 py-1.5 text-xs font-bold text-rose-100 hover:bg-rose-500/30 cursor-pointer"
                >
                  <Flag className="h-3.5 w-3.5" />
                  End Game
                </button>
              )}
            </div>
          )}
        </div>
      </div>

      {/* Main 3-Column Studio Board: Low Ladder | Center Stage + Briefcases | High Ladder */}
      <div
        className={`grid grid-cols-1 lg:grid-cols-12 gap-3 ${
          isProjector ? 'flex-1 min-h-0' : 'items-start'
        }`}
      >
        {/* Left 13 Low Peso Amounts */}
        <div className={`lg:col-span-2 ${isProjector ? 'h-full min-h-0' : ''}`}>
          {renderLadderColumn(leftLadder, 'low')}
        </div>

        {/* Center Briefcase Stage + Side Pedestal + Front-and-Center Metallic Opening Overlay */}
        <div
          className={`lg:col-span-8 rounded-2xl border border-amber-500/35 bg-gradient-to-b from-[#1E090F] via-[#13070B] to-[#0A0507] flex flex-col justify-between gap-3 relative overflow-hidden shadow-2xl ${
            isProjector ? 'p-3.5 h-full min-h-0' : 'p-4 sm:p-5'
          }`}
        >
          {/* FRONT-AND-CENTER 3D METALLIC BRIEFCASE OPENING SPOTLIGHT */}
          {isCaseOpeningNow && (
            <div className="absolute inset-0 z-30 flex flex-col items-center justify-center bg-black/88 backdrop-blur-md p-4">
              <p className="text-xs font-extrabold uppercase tracking-[0.26em] text-amber-300 mb-3">
                {d.openingIsPersonal
                  ? 'Dramatic Personal Briefcase Finale'
                  : `${d.openingByName ? `${d.openingByName} · ` : ''}Opening Briefcase #${d.openingCaseNumber}`}
              </p>

              <div className="dond-stage-case-perspective w-full max-w-sm">
                <div
                  className={`relative rounded-2xl border-2 border-slate-300/70 bg-gradient-to-b from-slate-900 via-slate-950 to-black p-4 shadow-2xl ${
                    !isRevealedStage ? 'dond-case-suspense' : ''
                  }`}
                >
                  {/* Top Handle + Hinge Assembly */}
                  <div className="mx-auto mb-2 w-24 h-3.5 rounded-t-lg border-t-4 border-x-4 border-slate-300 bg-slate-800/80 shadow-inner" />

                  {/* Inner Padded Velvet Interior + Revealed Cash Amount */}
                  <div className="relative h-44 sm:h-48 rounded-xl border-2 border-slate-700 bg-gradient-to-b from-slate-950 via-[#15080d] to-black flex flex-col items-center justify-center p-4 overflow-hidden shadow-inner">
                    <div className="absolute inset-x-3 top-2 flex justify-between opacity-45">
                      <span className="h-2 w-6 rounded-sm bg-slate-400" />
                      <span className="h-2 w-6 rounded-sm bg-slate-400" />
                    </div>

                    {isRevealedStage ? (
                      <div className="text-center space-y-1.5 animate-strike-pop">
                        <span className="inline-block rounded border border-amber-400/50 bg-amber-400/15 px-2.5 py-0.5 font-mono-num text-xs font-bold text-amber-300">
                          CASE #{d.openingCaseNumber}
                        </span>
                        <p
                          className={`font-mono-num text-3xl sm:text-4xl font-black tracking-tight drop-shadow ${
                            isHighTierValue ? 'text-amber-300' : 'text-emerald-400'
                          }`}
                        >
                          {formatPeso(revealedVal)}
                        </p>
                        <p className="text-[11px] font-bold uppercase tracking-wider text-slate-300">
                          {isHighTierValue ? 'Big Money Inside!' : 'Safe Low Value!'}
                        </p>
                      </div>
                    ) : (
                      <p className="font-mono-num text-xs uppercase tracking-widest text-slate-500">
                        Unlocking Latches...
                      </p>
                    )}

                    {/* Physical Metallic Front Lid that Hinges Upward (-115deg) */}
                    <div
                      className={`dond-stage-case-lid ${
                        isRevealedStage ? 'is-open' : ''
                      } absolute inset-0 rounded-xl dond-metallic-shell border-2 border-slate-200/80 flex flex-col items-center justify-between p-3`}
                    >
                      <div className="w-full flex items-center justify-between px-1">
                        <span className="h-2.5 w-2.5 rounded-full bg-slate-600 border border-slate-200" />
                        <span className="h-2 w-10 rounded bg-slate-800/70 border border-slate-300/60" />
                        <span className="h-2.5 w-2.5 rounded-full bg-slate-600 border border-slate-200" />
                      </div>

                      <div className="w-full flex-1 my-1.5 rounded-lg dond-metallic-rib border border-slate-400/50 flex items-center justify-center">
                        <div className="rounded-xl border-2 border-amber-400/80 bg-slate-950/90 px-6 py-2 shadow-lg">
                          <span className="font-mono-num text-4xl sm:text-5xl font-black text-amber-300">
                            {d.openingCaseNumber}
                          </span>
                        </div>
                      </div>

                      <div className="w-full flex items-center justify-between px-2">
                        <span className="h-3 w-7 rounded-sm bg-gradient-to-b from-amber-200 to-amber-500 border border-slate-900 shadow" />
                        <span className="text-[9px] font-extrabold uppercase tracking-[0.25em] text-slate-900">
                          GAME NIGHT STUDIO
                        </span>
                        <span className="h-3 w-7 rounded-sm bg-gradient-to-b from-amber-200 to-amber-500 border border-slate-900 shadow" />
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* Flashing Banker Offer Card (3 Rings before revealing offer + deep male voiceover) */}
          {session.phase === 'dond_offer' && (
            <div className="dond-offer-flash-card rounded-2xl border-2 border-amber-400 bg-gradient-to-br from-[#230910] via-[#13060B] to-[#0B0507] p-4 sm:p-5 text-center space-y-3 shrink-0">
              <div className="flex items-center justify-center gap-3">
                <div className="dond-phone-ringing flex h-11 w-11 items-center justify-center rounded-full bg-amber-400 text-slate-950 shadow-lg">
                  <PhoneCall className="h-6 w-6" />
                </div>
                <div className="text-left">
                  <p className="text-xs font-extrabold uppercase tracking-[0.22em] text-amber-300">
                    {offerRevealed
                      ? 'The Banker Speaks'
                      : `Incoming Call From The Banker · Ring ${ringStep} of 3`}
                  </p>
                  <p className="font-display text-xl sm:text-2xl font-black text-white">
                    DEAL OR NO DEAL?
                  </p>
                </div>
              </div>

              {!offerRevealed ? (
                <div className="py-3 space-y-1.5">
                  <div className="inline-flex items-center gap-2 rounded-xl border border-amber-400/40 bg-amber-400/15 px-4 py-2 text-amber-200">
                    <Volume2 className="h-4 w-4 animate-pulse text-amber-300" />
                    <span className="font-mono-num text-base sm:text-lg font-black tracking-wider">
                      RINGING BANKER HOTLINE... ({ringStep}/3)
                    </span>
                  </div>
                  <p className="text-xs text-rose-100/70">
                    Offer will flash &amp; announce after the third ring...
                  </p>
                </div>
              ) : d.variant === 'briefcase_battle' ? (
                <div className="space-y-2 animate-strike-pop">
                  <p className="font-display text-2xl sm:text-3xl font-black text-amber-300">
                    PRIVATE OFFERS SENT TO PHONES!
                  </p>
                  <p className="text-xs sm:text-sm text-slate-300">
                    Board Reference Offer:{' '}
                    <span className="font-mono-num font-bold text-white">
                      {formatPeso(d.bankerOffer || 0)}
                    </span>{' '}
                    · Accept DEAL to cash out &amp; reveal your briefcase!
                  </p>
                </div>
              ) : (
                <div className="space-y-1.5 animate-strike-pop">
                  <p className="font-mono-num text-4xl sm:text-5xl font-black text-emerald-400 drop-shadow">
                    {formatPeso(d.bankerOffer || 0)}
                  </p>
                  {d.variant === 'syndicate' && (
                    <p className="text-xs sm:text-sm text-slate-300">
                      Split across {Math.max(1, session.players.length)} players:{' '}
                      <span className="font-mono-num font-bold text-amber-300">
                        {formatPeso(
                          Math.round((d.bankerOffer || 0) / Math.max(1, session.players.length))
                        )}
                      </span>{' '}
                      each
                      {d.settings.sideBetEnabled ? ` (${d.settings.sideBetMultiplier}× Final-2 Side-Bet active)` : ''}
                    </p>
                  )}
                </div>
              )}

              {/* Syndicate Vote Tally / Tie-Break */}
              {d.variant === 'syndicate' && (
                <div className="flex flex-wrap items-center justify-center gap-4 pt-1 text-xs">
                  <span className="font-mono-num font-bold text-slate-200">
                    Votes Cast: {d.dealVotesCount + d.noDealVotesCount}/{d.totalEligibleVoters}
                  </span>
                  {d.votesRevealed && (
                    <span className="font-mono-num font-bold text-amber-300">
                      {d.dealVotesCount} DEAL · {d.noDealVotesCount} NO DEAL
                    </span>
                  )}
                  {d.awaitingCaptainTieBreak && (
                    <span className="font-bold text-amber-300 animate-pulse">
                      TIE! Team Captain {d.teamCaptainPlayerName} holds the deciding vote!
                    </span>
                  )}
                </div>
              )}

              {/* Host Controls During Offer */}
              {isHost && !isProjector && offerRevealed && (
                <div className="flex flex-wrap items-center justify-center gap-3 pt-1">
                  {d.variant === 'original' && onRespondOffer && (
                    <>
                      <button
                        type="button"
                        onClick={() => onRespondOffer('deal')}
                        className="rounded-xl bg-emerald-500 px-6 py-2.5 text-sm font-black text-slate-950 hover:bg-emerald-400 cursor-pointer"
                      >
                        DEAL ({formatPeso(d.bankerOffer || 0)})
                      </button>
                      <button
                        type="button"
                        onClick={() => onRespondOffer('no_deal')}
                        className="rounded-xl bg-rose-600 px-6 py-2.5 text-sm font-black text-white hover:bg-rose-500 cursor-pointer"
                      >
                        NO DEAL!
                      </button>
                    </>
                  )}
                  {d.variant === 'syndicate' && (
                    <>
                      {!d.awaitingCaptainTieBreak && onResolveVotes && (
                        <button
                          type="button"
                          onClick={onResolveVotes}
                          className="rounded-xl bg-amber-400 px-5 py-2 text-xs font-black text-slate-950 hover:bg-amber-300 cursor-pointer"
                        >
                          Lock &amp; Tally Votes Now
                        </button>
                      )}
                      {d.awaitingCaptainTieBreak && onRespondOffer && (
                        <>
                          <button
                            type="button"
                            onClick={() => onRespondOffer('deal')}
                            className="rounded-xl bg-emerald-500 px-5 py-2 text-xs font-black text-slate-950 hover:bg-emerald-400 cursor-pointer"
                          >
                            Captain Override: DEAL
                          </button>
                          <button
                            type="button"
                            onClick={() => onRespondOffer('no_deal')}
                            className="rounded-xl bg-rose-600 px-5 py-2 text-xs font-black text-white hover:bg-rose-500 cursor-pointer"
                          >
                            Captain Override: NO DEAL
                          </button>
                        </>
                      )}
                    </>
                  )}
                  {d.variant === 'briefcase_battle' && onResolveVotes && (
                    <button
                      type="button"
                      onClick={onResolveVotes}
                      className="rounded-xl bg-amber-400 px-5 py-2 text-xs font-black text-slate-950 hover:bg-amber-300 cursor-pointer"
                    >
                      Close Offer Window &amp; Continue Battle
                    </button>
                  )}
                </div>
              )}
            </div>
          )}

          {/* Final 2 Keep or Swap Banner */}
          {session.phase === 'dond_final_choice' && (
            <div className="rounded-2xl border-2 border-amber-400 bg-[#1B090E] p-4 text-center space-y-3 shrink-0">
              <p className="text-xs font-bold uppercase tracking-wider text-amber-300">
                Final Two Briefcases Remain!
              </p>
              <p className="font-display text-xl sm:text-2xl font-extrabold text-white">
                Keep Case #{d.personalCaseNumber} or Swap for Case #
                {otherFinalCase?.caseNumber ?? '?'}?
              </p>
              {isHost && !isProjector && onRespondOffer && (
                <div className="flex flex-wrap justify-center gap-3">
                  <button
                    type="button"
                    onClick={() => onRespondOffer('keep')}
                    className="rounded-xl bg-amber-400 px-5 py-2.5 text-sm font-black text-slate-950 hover:bg-amber-300 cursor-pointer"
                  >
                    KEEP CASE #{d.personalCaseNumber}
                  </button>
                  {otherFinalCase && (
                    <button
                      type="button"
                      onClick={() => onRespondOffer('swap')}
                      className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-500 px-5 py-2.5 text-sm font-black text-slate-950 hover:bg-emerald-400 cursor-pointer"
                    >
                      <RefreshCw className="h-4 w-4" />
                      SWAP FOR CASE #{otherFinalCase.caseNumber}
                    </button>
                  )}
                </div>
              )}
            </div>
          )}

          {/* Last Revealed Case Banner */}
          {session.phase === 'dond_picking' && d.lastOpenedCase && (
            <div
              className={`rounded-xl border px-4 py-2.5 flex flex-wrap items-center justify-between gap-2 text-xs sm:text-sm shrink-0 ${
                d.lastOpenedCase.reaction === 'bad'
                  ? 'border-rose-500/50 bg-rose-950/60 text-rose-100'
                  : d.lastOpenedCase.reaction === 'good'
                    ? 'border-emerald-500/50 bg-emerald-950/60 text-emerald-100'
                    : 'border-slate-700 bg-slate-950 text-slate-200'
              }`}
            >
              <span className="font-semibold">
                Case #{d.lastOpenedCase.caseNumber} ({d.lastOpenedCase.openedBy}) held{' '}
                <strong className="font-mono-num text-white">
                  {formatPeso(d.lastOpenedCase.value)}
                </strong>
              </span>
              <span className="font-bold">
                {d.lastOpenedCase.reaction === 'bad'
                  ? 'Ouch — High Value Knocked Out!'
                  : d.lastOpenedCase.reaction === 'good'
                    ? 'Nice! Low Amount Eliminated!'
                    : 'Case Cleared'}
              </span>
            </div>
          )}

          {/* Main Briefcases Grid + Side Pedestal for Original Mode Personal Case */}
          <div
            className={`flex flex-col md:flex-row gap-3 ${
              isProjector ? 'flex-1 min-h-0 items-center' : 'items-stretch'
            }`}
          >
            {/* Dedicated Side Pedestal in Original Mode (removes chosen case from grid) */}
            {showSidePersonalCase && (
              <div
                className={`md:w-36 shrink-0 rounded-2xl border-2 border-amber-400/70 bg-gradient-to-b from-amber-500/15 via-[#1C0A10] to-black flex flex-col items-center justify-center text-center gap-2 ${
                  isProjector ? 'p-2.5 self-stretch' : 'p-4'
                }`}
              >
                <span className="inline-flex items-center gap-1 rounded bg-amber-400/20 border border-amber-400/40 px-2 py-0.5 text-[10px] font-extrabold uppercase tracking-wider text-amber-300">
                  <Shield className="h-3 w-3" />
                  Your Case
                </span>

                <div className="w-full max-w-[104px] rounded-xl dond-metallic-shell border-2 border-amber-300/80 p-2.5 flex flex-col items-center justify-center shadow-lg">
                  <div className="w-8 h-1.5 rounded-t border-t-2 border-x-2 border-slate-800 mb-1" />
                  <div className="rounded-lg bg-slate-950/90 border border-amber-400/70 px-3 py-1.5">
                    <span className="font-mono-num text-2xl sm:text-3xl font-black text-amber-300">
                      {d.personalCaseNumber}
                    </span>
                  </div>
                </div>

                <p className="text-[11px] font-semibold text-amber-100/80 leading-tight">
                  {d.activePlayerName || 'Contestant'}&apos;s Briefcase
                </p>
              </div>
            )}

            {/* Briefcases Grid (25 cases in Original once picked, 26 in setup/other variants) */}
            <div
              className={`flex-1 grid grid-cols-4 sm:grid-cols-5 md:grid-cols-5 gap-2 sm:gap-2.5 ${
                isProjector ? 'content-center h-full' : ''
              }`}
            >
              {gridCases.map((c) => {
                const isOpeningThis =
                  isCaseOpeningNow && d.openingCaseNumber === c.caseNumber;
                const isHeldLucky = c.isPersonalOrLucky && !c.opened;
                const clickable =
                  canHostClickCase &&
                  !c.opened &&
                  !(session.phase === 'dond_picking' && isHeldLucky);

                return (
                  <button
                    key={c.caseNumber}
                    type="button"
                    disabled={!clickable}
                    onClick={() =>
                      handleCaseClick(c.caseNumber, c.opened, c.isPersonalOrLucky)
                    }
                    className={`relative rounded-xl border transition-all flex flex-col items-center justify-center text-center ${
                      isProjector ? 'py-2 px-1.5 min-h-[58px]' : 'py-3 px-2 min-h-[74px]'
                    } ${
                      isOpeningThis
                        ? 'dond-case-suspense border-amber-300 dond-metallic-shell text-slate-950 shadow-xl shadow-amber-500/40 z-10'
                        : c.opened
                          ? 'border-rose-950/80 bg-black/65 text-slate-400'
                          : isHeldLucky
                            ? 'border-emerald-400 bg-gradient-to-b from-emerald-500/25 to-slate-900 text-emerald-200 shadow-md shadow-emerald-500/15'
                            : clickable
                              ? 'dond-metallic-shell border-slate-200/80 text-slate-950 hover:scale-[1.03] hover:brightness-105 cursor-pointer'
                              : 'dond-metallic-shell border-slate-300/70 text-slate-950'
                    }`}
                  >
                    {c.opened ? (
                      <>
                        <span className="font-mono-num text-[10px] text-slate-500">
                          #{c.caseNumber}
                        </span>
                        <span
                          className={`font-mono-num font-black leading-tight break-all ${
                            (c.value || 0) >= 100000
                              ? 'text-rose-400'
                              : 'text-emerald-300'
                          } ${isProjector ? 'text-[11px]' : 'text-xs'}`}
                        >
                          {formatPeso(c.value || 0)}
                        </span>
                        {c.revealedOwnerName && (
                          <span className="text-[9px] font-semibold text-amber-300 truncate max-w-full">
                            {c.revealedOwnerName}
                          </span>
                        )}
                      </>
                    ) : (
                      <>
                        <div
                          className={`w-6 h-1.5 rounded-t border-t-2 border-x-2 mb-0.5 ${
                            isHeldLucky ? 'border-emerald-300' : 'border-slate-800/80'
                          }`}
                        />
                        <div
                          className={`rounded-md px-2 py-0.5 ${
                            isHeldLucky
                              ? ''
                              : 'bg-slate-950/90 border border-amber-400/60 text-amber-300 shadow-sm'
                          }`}
                        >
                          <span
                            className={`font-mono-num font-black leading-none ${
                              isProjector ? 'text-lg' : 'text-xl'
                            }`}
                          >
                            {c.caseNumber}
                          </span>
                        </div>
                        {isHeldLucky && (
                          <span className="mt-1 inline-flex items-center gap-0.5 text-[9px] font-extrabold uppercase tracking-wider text-emerald-300">
                            {d.variant === 'briefcase_battle' ? (
                              <>
                                <Lock className="h-2.5 w-2.5" />
                                SEALED
                              </>
                            ) : d.variant === 'syndicate' ? (
                              <>
                                <Sparkles className="h-2.5 w-2.5" />
                                LUCKY
                              </>
                            ) : (
                              <>
                                <Shield className="h-2.5 w-2.5" />
                                YOURS
                              </>
                            )}
                          </span>
                        )}
                      </>
                    )}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Setup / Roster Footer Inside Center Arena */}
          {d.variant === 'briefcase_battle' && d.battleRoster.length > 0 && (
            <div className="rounded-xl border border-rose-950 bg-black/70 px-3 py-2.5 flex flex-wrap items-center gap-2 shrink-0">
              <span className="text-[11px] font-bold uppercase tracking-wider text-amber-300 mr-1 flex items-center gap-1">
                <Users className="h-3.5 w-3.5" />
                Battle Roster:
              </span>
              {d.battleRoster.map((entry) => (
                <div
                  key={entry.playerId}
                  className={`rounded-lg border px-2.5 py-1 text-xs flex items-center gap-1.5 ${
                    entry.status === 'dealt'
                      ? 'border-emerald-500/40 bg-emerald-500/15 text-emerald-200'
                      : d.activePlayerId === entry.playerId && session.phase === 'dond_picking'
                        ? 'border-amber-400 bg-amber-400/20 text-white'
                        : 'border-slate-800 bg-slate-900 text-slate-300'
                  }`}
                >
                  <span className="font-semibold">{entry.playerName}</span>
                  {entry.status === 'dealt' ? (
                    <span className="font-mono-num text-[11px] font-bold text-emerald-300">
                      DEALT {formatPeso(entry.finalPayout)}
                      {entry.revealedCaseNumber ? ` (#${entry.revealedCaseNumber})` : ''}
                    </span>
                  ) : entry.hasClaimedCase ? (
                    <CheckCircle2 className="h-3.5 w-3.5 text-emerald-400" />
                  ) : (
                    <span className="text-[10px] text-amber-300">Choosing...</span>
                  )}
                </div>
              ))}
            </div>
          )}

          {/* Host Setup Controls */}
          {isHost && !isProjector && session.phase === 'dond_setup' && (
            <div className="rounded-xl border border-amber-400/35 bg-black/75 p-3.5 flex flex-wrap items-center justify-between gap-3 shrink-0">
              {d.variant === 'original' ? (
                <>
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="text-xs font-semibold text-slate-300">
                      Hot Seat Contestant:
                    </span>
                    <select
                      value={d.activePlayerId || ''}
                      onChange={(e) => onSelectActivePlayer?.(e.target.value)}
                      className="rounded-lg border border-slate-700 bg-slate-900 px-3 py-1.5 text-xs text-white"
                    >
                      {session.players.length === 0 ? (
                        <option value="">Host Solo Showcase</option>
                      ) : (
                        session.players.map((p) => (
                          <option key={p.id} value={p.id}>
                            {p.name}
                          </option>
                        ))
                      )}
                    </select>
                  </div>
                  <p className="text-xs text-amber-300 font-medium">
                    Contestant can pick Case #1–26 on their phone, or click any case above!
                  </p>
                </>
              ) : (
                <>
                  <div className="text-xs text-slate-300">
                    {d.variant === 'syndicate' ? (
                      <>
                        Lucky Case Votes:{' '}
                        <strong className="font-mono-num text-amber-300">
                          {Object.keys(d.luckyCaseVotes).length}/{session.players.length}
                        </strong>
                        {d.settings.sideBetEnabled && ' · Secret Side-Bets Enabled'}
                      </>
                    ) : (
                      <>
                        Claimed Briefcases:{' '}
                        <strong className="font-mono-num text-amber-300">
                          {d.battleRoster.filter((r) => r.hasClaimedCase).length}/
                          {d.battleRoster.length}
                        </strong>
                      </>
                    )}
                  </div>
                  <button
                    type="button"
                    onClick={() => onLockSetup?.()}
                    className="rounded-xl bg-emerald-500 px-5 py-2 text-xs font-black text-slate-950 hover:bg-emerald-400 cursor-pointer"
                  >
                    Lock Setup &amp; Start Round 1
                  </button>
                </>
              )}
            </div>
          )}
        </div>

        {/* Right 13 High Peso Amounts */}
        <div className={`lg:col-span-2 ${isProjector ? 'h-full min-h-0' : ''}`}>
          {renderLadderColumn(rightLadder, 'high')}
        </div>
      </div>
    </div>
  );
};
