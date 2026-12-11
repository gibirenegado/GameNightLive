import React, { useEffect, useState } from 'react';
import {
  Briefcase,
  CheckCircle2,
  Crown,
  Lock,
  LogOut,
  PhoneCall,
  RefreshCw,
  Shield,
  Sparkles,
  Trophy,
  Volume2,
} from 'lucide-react';
import type { LiveSessionState } from '../types';
import { formatPeso } from '../utils/format';
import { CountdownBadge } from './CountdownBadge';

interface PlayerDealOrNoDealViewProps {
  session: LiveSessionState;
  playerId: string;
  notice?: string | null;
  onPickPersonalCase: (caseNumber: number) => void;
  onVoteLuckyCase: (caseNumber: number) => void;
  onPlaceSideBet: (caseNumber: number) => void;
  onClaimBattleCase: (caseNumber: number) => void;
  onOpenCase: (caseNumber: number) => void;
  onRespondOffer: (choice: 'deal' | 'no_deal' | 'keep' | 'swap') => void;
  onCastVote: (vote: 'deal' | 'no_deal') => void;
  onCaptainTieBreak: (choice: 'deal' | 'no_deal') => void;
  onBattleDecision: (choice: 'deal' | 'no_deal') => void;
  onLeaveSession: () => void;
}

export const PlayerDealOrNoDealView: React.FC<PlayerDealOrNoDealViewProps> = ({
  session,
  playerId,
  notice,
  onPickPersonalCase,
  onVoteLuckyCase,
  onPlaceSideBet,
  onClaimBattleCase,
  onOpenCase,
  onRespondOffer,
  onCastVote,
  onCaptainTieBreak,
  onBattleDecision,
  onLeaveSession,
}) => {
  const d = session.dealOrNoDeal;
  const [offerRevealed, setOfferRevealed] = useState(false);
  const [ringStep, setRingStep] = useState<1 | 2 | 3>(1);

  useEffect(() => {
    if (!d || session.phase !== 'dond_offer') {
      setOfferRevealed(false);
      setRingStep(1);
      return;
    }

    setOfferRevealed(false);
    setRingStep(1);

    const t2 = window.setTimeout(() => setRingStep(2), 850);
    const t3 = window.setTimeout(() => setRingStep(3), 1700);
    const tReveal = window.setTimeout(() => setOfferRevealed(true), 2450);

    return () => {
      window.clearTimeout(t2);
      window.clearTimeout(t3);
      window.clearTimeout(tReveal);
    };
  }, [session.phase, d?.offerFlashNonce]);

  const me = session.players.find((p) => p.id === playerId);
  if (!d) return null;

  const isActivePicker = !d.activePlayerId || d.activePlayerId === playerId;
  const isCaptain = d.teamCaptainPlayerId === playerId;
  const unopenedCases = d.cases.filter((c) => !c.opened);
  const otherFinalCase =
    unopenedCases.find((c) => c.caseNumber !== d.personalCaseNumber) || null;

  const myCaseNumber =
    d.variant === 'briefcase_battle' ? d.myClaimedCase : d.personalCaseNumber;

  const hidePersonalInOriginalGrid =
    d.variant === 'original' &&
    d.personalCaseNumber !== null &&
    session.phase !== 'dond_setup';

  const pickGridCases = hidePersonalInOriginalGrid
    ? d.cases.filter((c) => c.caseNumber !== d.personalCaseNumber)
    : d.cases;

  const mySideBetAlive =
    d.variant === 'syndicate' &&
    d.mySideBetCase !== null &&
    !d.cases.find((c) => c.caseNumber === d.mySideBetCase)?.opened;

  const handleVibrate = () => {
    if (typeof navigator !== 'undefined' && navigator.vibrate) {
      navigator.vibrate(45);
    }
  };

  const isRevealedStage = d.openingStage === 'revealed';

  return (
    <div className="min-h-screen bg-gradient-to-b from-[#1A070C] via-[#100508] to-black">
      <div className="mx-auto max-w-lg px-4 py-5 space-y-5">
        {/* Authentic Crimson & Gold DOND Player Header */}
        <div className="rounded-xl border border-amber-500/40 bg-[#230910] p-4 flex items-center justify-between gap-3 shadow-lg">
          <div className="min-w-0">
            <p className="text-xs font-semibold text-amber-300">
              PIN {session.pin} ·{' '}
              {d.variant === 'original'
                ? 'ORIGINAL DEAL OR NO DEAL'
                : d.variant === 'syndicate'
                  ? 'THE SYNDICATE CO-OP'
                  : 'BRIEFCASE BATTLE'}
            </p>
            <h2 className="font-display text-xl font-bold text-white truncate">
              {me?.name || 'Contestant'}
            </h2>
          </div>
          <div className="text-right shrink-0">
            {myCaseNumber !== null ? (
              <>
                <p className="text-[11px] font-medium text-amber-200/80">
                  {d.variant === 'syndicate' ? 'LUCKY CASE' : 'YOUR CASE'}
                </p>
                <p className="font-mono-num text-2xl font-black text-amber-300">
                  #{myCaseNumber}
                </p>
              </>
            ) : (
              <>
                <p className="text-[11px] font-medium text-amber-200/80">ROUND</p>
                <p className="font-mono-num text-2xl font-black text-white">
                  {d.currentRoundIndex + 1}
                </p>
              </>
            )}
          </div>
        </div>

        {notice && (
          <div className="rounded-xl border border-amber-400/50 bg-amber-400/15 px-4 py-3 text-xs font-semibold text-amber-200">
            {notice}
          </div>
        )}

        {/* Lobby Wait */}
        {session.phase === 'lobby' && (
          <div className="rounded-xl border border-amber-500/35 bg-[#1B080D] p-8 text-center space-y-3">
            <Briefcase className="mx-auto h-10 w-10 text-amber-400" />
            <h3 className="font-display text-lg font-bold text-white">
              Waiting for Host to Start the Show
            </h3>
            <p className="text-xs text-rose-100/75">
              Keep your phone ready to pick briefcases and respond to the Banker!
            </p>
          </div>
        )}

        {/* SETUP PHASE */}
        {session.phase === 'dond_setup' && (
          <div className="space-y-4">
            {d.variant === 'original' && (
              <div className="rounded-xl border border-amber-400/45 bg-[#1B080D] p-4 space-y-3">
                <div className="text-center space-y-1">
                  <p className="font-display text-lg font-bold text-amber-300">
                    {isActivePicker
                      ? 'Choose Your Personal Briefcase!'
                      : `${d.activePlayerName || 'Contestant'} is choosing their briefcase...`}
                  </p>
                  <p className="text-xs text-rose-100/75">
                    Tap 1 of the 26 metallic briefcases below to place on your side pedestal.
                  </p>
                </div>
                <div className="grid grid-cols-5 sm:grid-cols-6 gap-2">
                  {d.cases.map((c) => (
                    <button
                      key={c.caseNumber}
                      type="button"
                      disabled={!isActivePicker}
                      onClick={() => {
                        handleVibrate();
                        onPickPersonalCase(c.caseNumber);
                      }}
                      className="dond-metallic-shell rounded-lg border border-slate-200/80 py-2.5 font-mono-num text-base font-black text-slate-950 active:scale-95 disabled:opacity-45 cursor-pointer"
                    >
                      {c.caseNumber}
                    </button>
                  ))}
                </div>
              </div>
            )}

            {d.variant === 'syndicate' && (
              <div className="space-y-4">
                <div className="rounded-xl border border-amber-400/45 bg-[#1B080D] p-4 space-y-3">
                  <div className="flex items-center justify-between">
                    <p className="font-display text-base font-bold text-amber-300">
                      1. Vote for Group Lucky Case
                    </p>
                    {d.luckyCaseVotes[playerId] && (
                      <span className="font-mono-num text-xs font-bold text-emerald-300">
                        Voted #{d.luckyCaseVotes[playerId]}
                      </span>
                    )}
                  </div>
                  <div className="grid grid-cols-6 gap-1.5">
                    {d.cases.map((c) => {
                      const selected = d.luckyCaseVotes[playerId] === c.caseNumber;
                      return (
                        <button
                          key={`lv_${c.caseNumber}`}
                          type="button"
                          onClick={() => {
                            handleVibrate();
                            onVoteLuckyCase(c.caseNumber);
                          }}
                          className={`rounded-lg border py-2 font-mono-num text-sm font-black transition ${
                            selected
                              ? 'border-emerald-300 bg-emerald-500 text-slate-950'
                              : 'border-amber-400/40 bg-black/60 text-amber-300 hover:bg-black'
                          }`}
                        >
                          {c.caseNumber}
                        </button>
                      );
                    })}
                  </div>
                </div>

                {d.settings.sideBetEnabled && (
                  <div className="rounded-xl border border-sky-500/40 bg-[#1B080D] p-4 space-y-3">
                    <div className="flex items-center justify-between gap-2">
                      <p className="font-display text-base font-bold text-sky-300 flex items-center gap-1.5">
                        <Sparkles className="h-4 w-4 text-amber-400" />
                        2. Secret Side-Bet ({d.settings.sideBetMultiplier}× Bonus)
                      </p>
                      {d.mySideBetCase && (
                        <span className="font-mono-num text-xs font-bold text-sky-300">
                          Secret #{d.mySideBetCase}
                        </span>
                      )}
                    </div>
                    <p className="text-xs text-rose-100/75">
                      Pick which briefcase you secretly think holds the highest value. If it reaches the Final Two, you earn {d.settings.sideBetMultiplier}×!
                    </p>
                    <div className="grid grid-cols-6 gap-1.5">
                      {d.cases.map((c) => {
                        const selected = d.mySideBetCase === c.caseNumber;
                        return (
                          <button
                            key={`sb_${c.caseNumber}`}
                            type="button"
                            onClick={() => {
                              handleVibrate();
                              onPlaceSideBet(c.caseNumber);
                            }}
                            className={`rounded-lg border py-2 font-mono-num text-sm font-black transition ${
                              selected
                                ? 'border-sky-300 bg-sky-400 text-slate-950'
                                : 'border-slate-700 bg-black/60 text-slate-200 hover:bg-black'
                            }`}
                          >
                            {c.caseNumber}
                          </button>
                        );
                      })}
                    </div>
                  </div>
                )}
              </div>
            )}

            {d.variant === 'briefcase_battle' && (
              <div className="rounded-xl border border-amber-400/45 bg-[#1B080D] p-4 space-y-3">
                <div className="text-center space-y-1">
                  <p className="font-display text-lg font-bold text-amber-300">
                    {d.myClaimedCase
                      ? `Secret Briefcase #${d.myClaimedCase} Claimed!`
                      : 'Claim 1 Secret Personal Briefcase'}
                  </p>
                  <p className="text-xs text-rose-100/75">
                    Keep your case number secret! Only you see your briefcase badge.
                  </p>
                </div>
                <div className="grid grid-cols-6 gap-1.5">
                  {d.cases.map((c) => {
                    const mine = d.myClaimedCase === c.caseNumber;
                    return (
                      <button
                        key={`bc_${c.caseNumber}`}
                        type="button"
                        onClick={() => {
                          handleVibrate();
                          onClaimBattleCase(c.caseNumber);
                        }}
                        className={`rounded-lg border py-2.5 font-mono-num text-sm font-black transition cursor-pointer ${
                          mine
                            ? 'border-emerald-300 bg-emerald-500 text-slate-950 shadow-lg'
                            : 'dond-metallic-shell border-slate-200/80 text-slate-950'
                        }`}
                      >
                        {c.caseNumber}
                      </button>
                    );
                  })}
                </div>
              </div>
            )}
          </div>
        )}

        {/* PICKING PHASE */}
        {session.phase === 'dond_picking' && (
          <div className="space-y-4">
            <div
              className={`rounded-xl border p-4 text-center space-y-1 ${
                isActivePicker && d.myBattleStatus !== 'dealt'
                  ? 'border-emerald-400 bg-emerald-500/15'
                  : 'border-amber-500/35 bg-[#1B080D]'
              }`}
            >
              <p className="font-display text-lg font-bold text-white">
                {d.variant === 'briefcase_battle' && d.myBattleStatus === 'dealt'
                  ? `Cashed Out! Final Payout: ${formatPeso(me?.score || 0)}`
                  : isActivePicker
                    ? `YOUR TURN — Open ${d.casesRemainingInRound} ${
                        d.casesRemainingInRound === 1 ? 'Case' : 'Cases'
                      }!`
                    : `Waiting for ${d.activePlayerName || 'picker'} to choose...`}
              </p>
              {d.mySideBetCase && (
                <p className="text-xs text-sky-300">
                  Secret Side-Bet Case #{d.mySideBetCase}:{' '}
                  {mySideBetAlive ? 'Still Alive!' : 'Eliminated'}
                </p>
              )}
            </div>

            {/* Side-Staged Personal Case Banner in Original Mode */}
            {hidePersonalInOriginalGrid && (
              <div className="rounded-xl border-2 border-amber-400/70 bg-gradient-to-r from-amber-500/15 via-[#250A12] to-black px-4 py-3 flex items-center justify-between gap-3">
                <div className="flex items-center gap-3">
                  <div className="dond-metallic-shell rounded-lg border border-amber-300 px-3 py-1.5 font-mono-num text-xl font-black text-slate-950 shadow">
                    #{d.personalCaseNumber}
                  </div>
                  <div>
                    <p className="text-xs font-extrabold uppercase tracking-wider text-amber-300 flex items-center gap-1">
                      <Shield className="h-3.5 w-3.5" />
                      Your Personal Briefcase
                    </p>
                    <p className="text-[11px] text-rose-100/80">
                      Safely staged beside the board until the end.
                    </p>
                  </div>
                </div>
              </div>
            )}

            <div className="grid grid-cols-5 sm:grid-cols-6 gap-2">
              {pickGridCases.map((c) => {
                const isMine = c.caseNumber === myCaseNumber;
                const isLockedCase = c.opened || c.isPersonalOrLucky;
                const canTap =
                  isActivePicker &&
                  d.myBattleStatus !== 'dealt' &&
                  !isLockedCase;

                return (
                  <button
                    key={c.caseNumber}
                    type="button"
                    disabled={!canTap}
                    onClick={() => {
                      handleVibrate();
                      onOpenCase(c.caseNumber);
                    }}
                    className={`rounded-lg border py-2.5 px-1 flex flex-col items-center justify-center min-h-[58px] transition ${
                      c.opened
                        ? 'border-rose-950 bg-black/70 text-slate-500 opacity-60'
                        : isMine
                          ? 'border-emerald-400 bg-emerald-500/20 text-emerald-200'
                          : c.isPersonalOrLucky
                            ? 'border-slate-700 bg-slate-900 text-slate-500 opacity-55'
                            : canTap
                              ? 'dond-metallic-shell border-slate-200/80 text-slate-950 active:scale-95 shadow cursor-pointer'
                              : 'border-amber-400/30 bg-[#18070C] text-amber-300/60'
                    }`}
                  >
                    {c.opened ? (
                      <span className="font-mono-num text-[10px] font-bold">
                        {formatPeso(c.value || 0)}
                      </span>
                    ) : (
                      <>
                        <span className="font-mono-num text-base font-black">
                          {c.caseNumber}
                        </span>
                        {isMine ? (
                          <span className="text-[9px] font-bold text-emerald-300 flex items-center gap-0.5">
                            <Shield className="h-2.5 w-2.5" />
                            {d.variant === 'syndicate' ? 'LUCKY' : 'YOURS'}
                          </span>
                        ) : c.isPersonalOrLucky ? (
                          <Lock className="h-3 w-3 text-slate-500" />
                        ) : null}
                      </>
                    )}
                  </button>
                );
              })}
            </div>
          </div>
        )}

        {/* 3D METALLIC SUSPENSE OPENING */}
        {(session.phase === 'dond_opening' || session.phase === 'dond_final_reveal') && (
          <div className="dond-stage-case-perspective rounded-2xl border-2 border-amber-400 bg-[#1B080D] p-6 text-center space-y-3 shadow-2xl">
            <p className="text-xs font-extrabold uppercase tracking-[0.2em] text-amber-300">
              {d.openingIsPersonal ? 'Final Briefcase Reveal' : `Opening Briefcase #${d.openingCaseNumber}`}
            </p>
            <div className="relative h-32 rounded-xl border-2 border-slate-700 bg-black flex flex-col items-center justify-center p-3 overflow-hidden">
              {isRevealedStage && d.openingRevealedValue !== null ? (
                <div className="space-y-1 animate-strike-pop">
                  <p className="font-mono-num text-3xl font-black text-emerald-400">
                    {formatPeso(d.openingRevealedValue)}
                  </p>
                </div>
              ) : (
                <span className="text-xs font-mono-num text-slate-500">Opening...</span>
              )}
              <div
                className={`dond-stage-case-lid ${
                  isRevealedStage ? 'is-open' : ''
                } absolute inset-0 dond-metallic-shell border-2 border-slate-200 flex items-center justify-center`}
              >
                <div className="rounded-lg bg-slate-950/90 border border-amber-400/70 px-4 py-1.5">
                  <span className="font-mono-num text-2xl font-black text-amber-300">
                    #{d.openingCaseNumber}
                  </span>
                </div>
              </div>
            </div>
            <p className="text-xs text-amber-200/80">Watch the main studio screen!</p>
          </div>
        )}

        {/* BANKER OFFER PHASE */}
        {session.phase === 'dond_offer' && (
          <div className="dond-offer-flash-card rounded-2xl border-2 border-amber-400 bg-[#1E080E] p-5 text-center space-y-4">
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2 text-amber-300">
                <PhoneCall className="dond-phone-ringing h-5 w-5" />
                <span className="text-xs font-extrabold uppercase tracking-wider">
                  {offerRevealed ? 'Banker Calling' : `Ring ${ringStep}/3...`}
                </span>
              </div>
              {d.voteEndsAt && <CountdownBadge timerEndsAt={d.voteEndsAt} playTicks />}
            </div>

            <div className="space-y-1">
              <p className="font-display text-xl font-black text-white">
                DEAL OR NO DEAL?
              </p>
              {!offerRevealed ? (
                <div className="py-3">
                  <span className="inline-flex items-center gap-2 rounded-lg border border-amber-400/40 bg-amber-400/15 px-3 py-1.5 text-xs font-bold text-amber-200">
                    <Volume2 className="h-4 w-4 animate-pulse" />
                    Banker Hotline Ringing ({ringStep}/3)...
                  </span>
                </div>
              ) : d.variant === 'briefcase_battle' ? (
                d.myBattleStatus === 'dealt' ? (
                  <div className="rounded-xl border border-emerald-500/40 bg-emerald-500/15 p-4 space-y-1">
                    <p className="text-xs font-bold text-emerald-300">
                      YOU ALREADY CASHED OUT!
                    </p>
                    <p className="font-mono-num text-3xl font-black text-white">
                      {formatPeso(me?.score || 0)}
                    </p>
                  </div>
                ) : (
                  <div className="space-y-1">
                    <p className="text-xs font-semibold text-sky-300">
                      YOUR PRIVATE BANKER OFFER:
                    </p>
                    <p className="font-mono-num text-4xl font-black text-emerald-400">
                      {formatPeso(d.myPrivateOffer ?? d.bankerOffer ?? 0)}
                    </p>
                    <p className="text-[11px] text-rose-300">
                      Warning: Choosing DEAL opens your secret Case #{d.myClaimedCase} publicly!
                    </p>
                  </div>
                )
              ) : (
                <p className="font-mono-num text-4xl font-black text-emerald-400 animate-strike-pop">
                  {formatPeso(d.bankerOffer || 0)}
                </p>
              )}
            </div>

            {/* Original Buttons */}
            {d.variant === 'original' && offerRevealed && (
              isActivePicker ? (
                <div className="grid grid-cols-2 gap-3 pt-1">
                  <button
                    type="button"
                    onClick={() => {
                      handleVibrate();
                      onRespondOffer('deal');
                    }}
                    className="rounded-xl bg-emerald-500 py-4 font-display text-xl font-black text-slate-950 hover:bg-emerald-400 active:scale-95 cursor-pointer"
                  >
                    DEAL!
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      handleVibrate();
                      onRespondOffer('no_deal');
                    }}
                    className="rounded-xl bg-rose-600 py-4 font-display text-xl font-black text-white hover:bg-rose-500 active:scale-95 cursor-pointer"
                  >
                    NO DEAL
                  </button>
                </div>
              ) : (
                <p className="text-xs text-rose-100/75">
                  Waiting for {d.activePlayerName || 'the contestant'} to decide...
                </p>
              )
            )}

            {/* Syndicate Secret Vote */}
            {d.variant === 'syndicate' && offerRevealed && (
              d.awaitingCaptainTieBreak ? (
                isCaptain ? (
                  <div className="space-y-3">
                    <p className="text-xs font-bold text-amber-300 flex items-center justify-center gap-1.5">
                      <Crown className="h-4 w-4" />
                      VOTE TIED — TEAM CAPTAIN DECIDES!
                    </p>
                    <div className="grid grid-cols-2 gap-3">
                      <button
                        type="button"
                        onClick={() => {
                          handleVibrate();
                          onCaptainTieBreak('deal');
                        }}
                        className="rounded-xl bg-emerald-500 py-4 font-display text-lg font-black text-slate-950 cursor-pointer"
                      >
                        TIE-BREAK: DEAL
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          handleVibrate();
                          onCaptainTieBreak('no_deal');
                        }}
                        className="rounded-xl bg-rose-600 py-4 font-display text-lg font-black text-white cursor-pointer"
                      >
                        TIE-BREAK: NO DEAL
                      </button>
                    </div>
                  </div>
                ) : (
                  <p className="text-xs font-bold text-amber-300">
                    Vote tied! Waiting for Team Captain {d.teamCaptainPlayerName} to break the tie...
                  </p>
                )
              ) : d.myVote ? (
                <div className="rounded-xl border border-slate-700 bg-black/70 p-4 space-y-1">
                  <CheckCircle2 className="mx-auto h-6 w-6 text-emerald-400" />
                  <p className="text-sm font-bold text-white">
                    Secret Vote Locked: {d.myVote === 'deal' ? 'DEAL' : 'NO DEAL'}
                  </p>
                  <p className="text-xs text-slate-400">
                    Votes cast: {d.dealVotesCount + d.noDealVotesCount}/{d.totalEligibleVoters}
                  </p>
                </div>
              ) : (
                <div className="space-y-2">
                  {mySideBetAlive && (
                    <p className="text-[11px] font-semibold text-sky-300">
                      Tip: Your Side-Bet Case #{d.mySideBetCase} is still alive! Say NO DEAL to reach Final 2 for {d.settings.sideBetMultiplier}×!
                    </p>
                  )}
                  <div className="grid grid-cols-2 gap-3">
                    <button
                      type="button"
                      onClick={() => {
                        handleVibrate();
                        onCastVote('deal');
                      }}
                      className="rounded-xl bg-emerald-500 py-4 font-display text-lg font-black text-slate-950 active:scale-95 cursor-pointer"
                    >
                      VOTE DEAL
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        handleVibrate();
                        onCastVote('no_deal');
                      }}
                      className="rounded-xl bg-rose-600 py-4 font-display text-lg font-black text-white active:scale-95 cursor-pointer"
                    >
                      VOTE NO DEAL
                    </button>
                  </div>
                </div>
              )
            )}

            {/* Briefcase Battle Private Offer Buttons */}
            {d.variant === 'briefcase_battle' && offerRevealed && d.myBattleStatus === 'active' && (
              d.myBattleDecision ? (
                <div className="rounded-xl border border-slate-700 bg-black/70 p-3 text-xs font-bold text-slate-200">
                  Choice recorded: {d.myBattleDecision === 'deal' ? 'DEAL' : 'NO DEAL'}
                </div>
              ) : (
                <div className="grid grid-cols-2 gap-3">
                  <button
                    type="button"
                    onClick={() => {
                      handleVibrate();
                      onBattleDecision('deal');
                    }}
                    className="rounded-xl bg-emerald-500 py-4 font-display text-base font-black text-slate-950 active:scale-95 cursor-pointer"
                  >
                    DEAL &amp; EXIT
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      handleVibrate();
                      onBattleDecision('no_deal');
                    }}
                    className="rounded-xl bg-rose-600 py-4 font-display text-base font-black text-white active:scale-95 cursor-pointer"
                  >
                    NO DEAL
                  </button>
                </div>
              )
            )}
          </div>
        )}

        {/* FINAL TWO KEEP OR SWAP */}
        {session.phase === 'dond_final_choice' && (
          <div className="rounded-2xl border-2 border-amber-400 bg-[#1B080D] p-5 text-center space-y-4">
            <p className="font-display text-xl font-black text-white">
              Final Two: Keep Case #{d.personalCaseNumber} or Swap for #
              {otherFinalCase?.caseNumber ?? '?'}?
            </p>
            {isActivePicker ? (
              <div className="grid grid-cols-2 gap-3">
                <button
                  type="button"
                  onClick={() => {
                    handleVibrate();
                    onRespondOffer('keep');
                  }}
                  className="rounded-xl bg-amber-400 py-4 font-display text-base font-black text-slate-950 cursor-pointer"
                >
                  KEEP #{d.personalCaseNumber}
                </button>
                {otherFinalCase && (
                  <button
                    type="button"
                    onClick={() => {
                      handleVibrate();
                      onRespondOffer('swap');
                    }}
                    className="inline-flex items-center justify-center gap-1.5 rounded-xl bg-emerald-500 py-4 font-display text-base font-black text-slate-950 cursor-pointer"
                  >
                    <RefreshCw className="h-4 w-4" />
                    SWAP #{otherFinalCase.caseNumber}
                  </button>
                )}
              </div>
            ) : (
              <p className="text-xs text-rose-100/75">Waiting for final choice on stage...</p>
            )}
          </div>
        )}

        {/* GAME OVER */}
        {session.phase === 'game_over' && (
          <div className="rounded-2xl border border-amber-400/50 bg-amber-400/10 p-6 text-center space-y-2">
            <Trophy className="mx-auto h-10 w-10 text-amber-400" />
            <p className="font-display text-xl font-bold text-white">
              {d.outcomeSummary?.headline || 'Show Complete!'}
            </p>
            {d.outcomeSummary?.subtext && (
              <p className="text-xs text-slate-200">{d.outcomeSummary.subtext}</p>
            )}
            <p className="font-mono-num text-2xl font-black text-emerald-400 pt-1">
              Your Payout: {formatPeso(me?.score || 0)}
            </p>
          </div>
        )}

        <div className="flex justify-center pt-1">
          <button
            type="button"
            onClick={onLeaveSession}
            className="flex items-center gap-2 rounded-lg border border-rose-950 px-4 py-2 text-xs font-medium text-rose-200/80 hover:bg-[#1B080D] hover:text-white transition-colors"
          >
            <LogOut className="h-3.5 w-3.5" />
            Leave Game Room
          </button>
        </div>
      </div>
    </div>
  );
};
