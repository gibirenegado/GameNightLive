import type {
  DealOrNoDealBattleRosterEntry,
  DealOrNoDealLiveState,
  DealOrNoDealSettings,
  DealOrNoDealVariant,
  LivePlayer,
  SessionPhase,
  SoundEffectName,
} from '../src/types.ts';
import {
  calculateBankerOffer,
  classifyOpenedCaseReaction,
  createDefaultDondSettings,
  normalizeDondValues,
} from '../src/utils/dond.ts';

export interface InternalDondCase {
  caseNumber: number; // 1..26
  value: number;
  opened: boolean;
  ownerPlayerId: string | null;
  ownerName: string | null;
  revealedOwnerName: string | null;
}

export interface InternalDondBattleState {
  claimedCase: number | null;
  status: 'picking' | 'active' | 'dealt' | 'opened';
  offer: number | null;
  dealChoice: 'deal' | 'no_deal' | null;
  finalPayout: number;
  revealedValue: number | null;
}

export interface InternalDondRuntime {
  settings: DealOrNoDealSettings;
  variant: DealOrNoDealVariant;
  cases: InternalDondCase[];
  sortedBoardValues: number[];
  currentRoundIndex: number;
  casesRemainingInRound: number;
  personalCaseNumber: number | null;
  activePlayerId: string | null;
  pickerRotationIndex: number;
  teamCaptainPlayerId: string | null;
  openingCaseNumber: number | null;
  openingIsPersonal: boolean;
  openingEndsAt: number | null;
  openingStage: 'hinging' | 'revealed' | null;
  openingRevealedValue: number | null;
  openingByName: string;
  lastOpenedCase: {
    caseNumber: number;
    value: number;
    reaction: 'good' | 'bad' | 'neutral';
    openedBy: string;
    nonce: number;
  } | null;
  bankerOffer: number | null;
  offerFlashNonce: number;
  bankerPhoneRinging: boolean;
  offerHistory: { round: number; offer: number }[];
  luckyCaseVotes: Record<string, number>;
  sideBets: Record<string, number>;
  dealVotes: Record<string, 'deal' | 'no_deal'>;
  voteEndsAt: number | null;
  votesRevealed: boolean;
  awaitingCaptainTieBreak: boolean;
  sideBetWinners: {
    playerId: string;
    playerName: string;
    caseNumber: number;
    bonusApplied: boolean;
    payout: number;
  }[];
  battleStates: Record<string, InternalDondBattleState>;
  outcomeSummary: {
    headline: string;
    subtext: string;
    totalPot: number;
    personalCaseValue: number | null;
  } | null;
  suspenseTimer?: NodeJS.Timeout;
  revealStageTimer?: NodeJS.Timeout;
  voteTimer?: NodeJS.Timeout;
}

export interface DondSessionAdapter {
  pin: string;
  phase: SessionPhase;
  players: LivePlayer[];
  dealOrNoDeal?: InternalDondRuntime;
  triggerCue: (effect: SoundEffectName, withConfetti?: boolean) => void;
  broadcast: () => void;
  sendToPlayer: (playerId: string, payload: Record<string, unknown>) => void;
  recordHistory: () => void;
}

function shuffleNumbers(arr: number[]): number[] {
  const copy = [...arr];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

export function clearDondTimers(d?: InternalDondRuntime) {
  if (!d) return;
  if (d.suspenseTimer) {
    clearTimeout(d.suspenseTimer);
    d.suspenseTimer = undefined;
  }
  if (d.revealStageTimer) {
    clearTimeout(d.revealStageTimer);
    d.revealStageTimer = undefined;
  }
  if (d.voteTimer) {
    clearTimeout(d.voteTimer);
    d.voteTimer = undefined;
  }
}

export function createDondRuntime(rawSettings?: DealOrNoDealSettings): InternalDondRuntime {
  const base = createDefaultDondSettings(rawSettings?.variant || 'original');
  const settings: DealOrNoDealSettings = {
    ...base,
    ...(rawSettings || {}),
    caseValues: normalizeDondValues(rawSettings?.caseValues),
    roundQuotas:
      Array.isArray(rawSettings?.roundQuotas) && rawSettings.roundQuotas.length > 0
        ? rawSettings.roundQuotas.map((q) => Math.max(1, Math.round(Number(q) || 1)))
        : base.roundQuotas,
    voteTimerSec: Math.max(8, Math.min(45, Math.round(Number(rawSettings?.voteTimerSec) || 15))),
    sideBetMultiplier: Math.max(1.1, Math.min(3, Number(rawSettings?.sideBetMultiplier) || 1.5)),
  };

  const sortedBoardValues = [...settings.caseValues].sort((a, b) => a - b);
  const shuffledValues = shuffleNumbers(sortedBoardValues);

  const cases: InternalDondCase[] = shuffledValues.map((val, idx) => ({
    caseNumber: idx + 1,
    value: val,
    opened: false,
    ownerPlayerId: null,
    ownerName: null,
    revealedOwnerName: null,
  }));

  return {
    settings,
    variant: settings.variant,
    cases,
    sortedBoardValues,
    currentRoundIndex: 0,
    casesRemainingInRound: settings.roundQuotas[0] || 6,
    personalCaseNumber: null,
    activePlayerId: null,
    pickerRotationIndex: 0,
    teamCaptainPlayerId: null,
    openingCaseNumber: null,
    openingIsPersonal: false,
    openingEndsAt: null,
    openingStage: null,
    openingRevealedValue: null,
    openingByName: '',
    lastOpenedCase: null,
    bankerOffer: null,
    offerFlashNonce: 0,
    bankerPhoneRinging: false,
    offerHistory: [],
    luckyCaseVotes: {},
    sideBets: {},
    dealVotes: {},
    voteEndsAt: null,
    votesRevealed: false,
    awaitingCaptainTieBreak: false,
    sideBetWinners: [],
    battleStates: {},
    outcomeSummary: null,
  };
}

export function ensureDondPlayerInit(ctx: DondSessionAdapter, player: LivePlayer) {
  const d = ctx.dealOrNoDeal;
  if (!d) return;
  if (d.variant === 'original' && !d.activePlayerId) {
    d.activePlayerId = player.id;
  }
  if (d.variant === 'syndicate') {
    if (!d.activePlayerId) d.activePlayerId = player.id;
    if (!d.teamCaptainPlayerId) d.teamCaptainPlayerId = player.id;
  }
  if (d.variant === 'briefcase_battle' && !d.battleStates[player.id]) {
    d.battleStates[player.id] = {
      claimedCase: null,
      status: ctx.phase === 'lobby' || ctx.phase === 'dond_setup' ? 'picking' : 'active',
      offer: null,
      dealChoice: null,
      finalPayout: 0,
      revealedValue: null,
    };
  }
}

export function startDondGame(ctx: DondSessionAdapter) {
  const fresh = createDondRuntime(ctx.dealOrNoDeal?.settings);
  clearDondTimers(ctx.dealOrNoDeal);
  ctx.dealOrNoDeal = fresh;
  for (const p of ctx.players) {
    p.score = 0;
    ensureDondPlayerInit(ctx, p);
  }
  ctx.phase = 'dond_setup';
  ctx.triggerCue('reveal');
  ctx.broadcast();
}

function getUnopenedCases(d: InternalDondRuntime): InternalDondCase[] {
  return d.cases.filter((c) => !c.opened);
}

function getRemainingValues(d: InternalDondRuntime): number[] {
  return d.cases.filter((c) => !c.opened).map((c) => c.value);
}

function getPickableCases(d: InternalDondRuntime): InternalDondCase[] {
  if (d.variant === 'briefcase_battle') {
    const sealedNumbers = new Set(
      Object.values(d.battleStates)
        .filter((b) => b.status === 'active' && b.claimedCase !== null)
        .map((b) => b.claimedCase!)
    );
    return d.cases.filter((c) => !c.opened && !sealedNumbers.has(c.caseNumber));
  }
  return d.cases.filter((c) => !c.opened && c.caseNumber !== d.personalCaseNumber);
}

function getRoundQuota(d: InternalDondRuntime, roundIdx: number): number {
  const quotas = d.settings.roundQuotas;
  const raw = roundIdx < quotas.length ? quotas[roundIdx] : 1;
  const pickableCount = getPickableCases(d).length;
  if (d.variant === 'briefcase_battle') {
    // Keep rounds brisk and ensure at least 1 unowned case or final reveal cleanly
    return Math.max(0, Math.min(raw, pickableCount));
  }
  // Never open down past Final 2 via regular round quota
  return Math.max(0, Math.min(raw, Math.max(0, pickableCount - 1)));
}

function rotateNextSyndicatePicker(ctx: DondSessionAdapter) {
  const d = ctx.dealOrNoDeal;
  if (!d || ctx.players.length === 0) return;
  const pool = ctx.players.filter((p) => p.connected);
  const list = pool.length > 0 ? pool : ctx.players;
  d.pickerRotationIndex = (d.pickerRotationIndex + 1) % list.length;
  d.activePlayerId = list[d.pickerRotationIndex].id;
}

function rotateNextBattlePicker(ctx: DondSessionAdapter) {
  const d = ctx.dealOrNoDeal;
  if (!d) return;
  const activePlayers = ctx.players.filter(
    (p) => d.battleStates[p.id]?.status === 'active'
  );
  if (activePlayers.length === 0) {
    d.activePlayerId = null;
    return;
  }
  const curIdx = activePlayers.findIndex((p) => p.id === d.activePlayerId);
  const nextIdx = curIdx === -1 ? 0 : (curIdx + 1) % activePlayers.length;
  d.activePlayerId = activePlayers[nextIdx].id;
}

function resolveSyndicateSetup(ctx: DondSessionAdapter, forcedCaseNum?: number) {
  const d = ctx.dealOrNoDeal;
  if (!d) return;
  let chosen = forcedCaseNum && forcedCaseNum >= 1 && forcedCaseNum <= 26 ? forcedCaseNum : null;

  if (!chosen) {
    const counts = new Map<number, number>();
    for (const cNum of Object.values(d.luckyCaseVotes)) {
      if (cNum >= 1 && cNum <= 26) {
        counts.set(cNum, (counts.get(cNum) || 0) + 1);
      }
    }
    if (counts.size > 0) {
      let bestCount = -1;
      let tied: number[] = [];
      for (const [cNum, cnt] of counts.entries()) {
        if (cnt > bestCount) {
          bestCount = cnt;
          tied = [cNum];
        } else if (cnt === bestCount) {
          tied.push(cNum);
        }
      }
      chosen = tied[Math.floor(Math.random() * tied.length)];
    } else {
      chosen = Math.floor(Math.random() * 26) + 1;
    }
  }

  d.personalCaseNumber = chosen;
  d.currentRoundIndex = 0;
  d.pickerRotationIndex = 0;
  d.activePlayerId = ctx.players[0]?.id || null;
  d.teamCaptainPlayerId = ctx.players[0]?.id || null;
  d.casesRemainingInRound = getRoundQuota(d, 0);
  ctx.phase = 'dond_picking';
  ctx.triggerCue('reveal');
  ctx.broadcast();
}

function resolveBattleSetup(ctx: DondSessionAdapter) {
  const d = ctx.dealOrNoDeal;
  if (!d) return;
  const taken = new Set<number>();
  for (const p of ctx.players) {
    const st = d.battleStates[p.id];
    if (st && st.claimedCase !== null) {
      taken.add(st.claimedCase);
    }
  }
  const available = d.cases
    .map((c) => c.caseNumber)
    .filter((n) => !taken.has(n));
  const shuffledAvail = shuffleNumbers(available);

  for (const p of ctx.players) {
    let st = d.battleStates[p.id];
    if (!st) {
      st = {
        claimedCase: null,
        status: 'picking',
        offer: null,
        dealChoice: null,
        finalPayout: 0,
        revealedValue: null,
      };
      d.battleStates[p.id] = st;
    }
    if (st.claimedCase === null && shuffledAvail.length > 0) {
      st.claimedCase = shuffledAvail.pop()!;
    }
    if (st.claimedCase !== null) {
      st.status = 'active';
      const cObj = d.cases.find((c) => c.caseNumber === st.claimedCase);
      if (cObj) {
        cObj.ownerPlayerId = p.id;
        cObj.ownerName = p.name;
      }
    }
  }

  d.currentRoundIndex = 0;
  d.activePlayerId =
    ctx.players.find((p) => d.battleStates[p.id]?.status === 'active')?.id || null;
  d.casesRemainingInRound = getRoundQuota(d, 0);
  ctx.phase = 'dond_picking';
  ctx.triggerCue('reveal');
  ctx.broadcast();
}

function startBankerOfferPhase(ctx: DondSessionAdapter) {
  const d = ctx.dealOrNoDeal;
  if (!d) return;
  clearDondTimers(d);

  const remainingVals = getRemainingValues(d);
  const totalRounds = Math.max(d.settings.roundQuotas.length, 6);
  const offer = calculateBankerOffer(remainingVals, d.currentRoundIndex, totalRounds);

  d.bankerOffer = offer;
  d.offerFlashNonce += 1;
  d.bankerPhoneRinging = true;
  d.offerHistory.push({ round: d.currentRoundIndex + 1, offer });
  d.dealVotes = {};
  d.votesRevealed = false;
  d.awaitingCaptainTieBreak = false;
  d.voteEndsAt = null;

  if (d.variant === 'briefcase_battle') {
    const activePlayers = ctx.players.filter(
      (p) => d.battleStates[p.id]?.status === 'active'
    );
    if (activePlayers.length === 0) {
      finishBriefcaseBattle(ctx);
      return;
    }
    for (const p of activePlayers) {
      const st = d.battleStates[p.id];
      const variance = (Math.random() - 0.5) * 0.08;
      st.offer = calculateBankerOffer(remainingVals, d.currentRoundIndex, totalRounds, variance);
      st.dealChoice = null;
    }
    const dur = d.settings.voteTimerSec || 15;
    d.voteEndsAt = Date.now() + dur * 1000;
    d.voteTimer = setTimeout(() => {
      resolveBattleOfferWindow(ctx);
    }, dur * 1000);
  } else if (d.variant === 'syndicate') {
    const dur = d.settings.voteTimerSec || 15;
    d.voteEndsAt = Date.now() + dur * 1000;
    d.voteTimer = setTimeout(() => {
      resolveSyndicateVotes(ctx);
    }, dur * 1000);
  }

  ctx.phase = 'dond_offer';
  ctx.triggerCue('dond_phone_ring');
  ctx.broadcast();
}

function advanceToNextRoundOrFinal(ctx: DondSessionAdapter) {
  const d = ctx.dealOrNoDeal;
  if (!d) return;
  clearDondTimers(d);
  d.bankerPhoneRinging = false;
  d.voteEndsAt = null;
  d.awaitingCaptainTieBreak = false;

  if (d.variant === 'briefcase_battle') {
    const activePlayers = ctx.players.filter(
      (p) => d.battleStates[p.id]?.status === 'active'
    );
    const pickable = getPickableCases(d);
    if (activePlayers.length <= 1 || pickable.length === 0) {
      finishBriefcaseBattle(ctx);
      return;
    }
    d.currentRoundIndex += 1;
    d.casesRemainingInRound = Math.max(1, getRoundQuota(d, d.currentRoundIndex));
    rotateNextBattlePicker(ctx);
    ctx.phase = 'dond_picking';
    ctx.broadcast();
    return;
  }

  const unopened = getUnopenedCases(d);
  if (unopened.length <= 2) {
    ctx.phase = 'dond_final_choice';
    ctx.triggerCue('dond_suspense');
    ctx.broadcast();
    return;
  }

  d.currentRoundIndex += 1;
  d.casesRemainingInRound = Math.max(1, getRoundQuota(d, d.currentRoundIndex));

  if (d.variant === 'syndicate' && ctx.players.length > 0) {
    const captainIdx = d.currentRoundIndex % ctx.players.length;
    d.teamCaptainPlayerId = ctx.players[captainIdx].id;
    rotateNextSyndicatePicker(ctx);
  }

  ctx.phase = 'dond_picking';
  ctx.broadcast();
}

function revealPersonalCaseFinale(
  ctx: DondSessionAdapter,
  mode: 'accepted_deal' | 'keep' | 'swap',
  dealPayout?: number
) {
  const d = ctx.dealOrNoDeal;
  if (!d) return;
  clearDondTimers(d);

  const unopened = getUnopenedCases(d);
  let targetCase = d.cases.find((c) => c.caseNumber === d.personalCaseNumber) || unopened[0];
  if (mode === 'swap') {
    const other = unopened.find((c) => c.caseNumber !== d.personalCaseNumber);
    if (other) {
      targetCase = other;
      d.personalCaseNumber = other.caseNumber;
    }
  }
  if (!targetCase) {
    ctx.phase = 'game_over';
    ctx.recordHistory();
    ctx.broadcast();
    return;
  }

  d.openingCaseNumber = targetCase.caseNumber;
  d.openingIsPersonal = true;
  d.openingStage = 'hinging';
  d.openingRevealedValue = null;
  d.openingEndsAt = Date.now() + 2950;
  d.openingByName =
    ctx.players.find((p) => p.id === d.activePlayerId)?.name || 'Contestant';
  ctx.phase = 'dond_final_reveal';
  ctx.triggerCue('dond_suspense');
  ctx.broadcast();

  d.revealStageTimer = setTimeout(() => {
    d.revealStageTimer = undefined;
    d.openingStage = 'revealed';
    d.openingRevealedValue = targetCase.value;
    const personalValue = targetCase.value;
    const finalWinCheck =
      mode === 'accepted_deal' && dealPayout !== undefined ? dealPayout : personalValue;
    const beatBankerCheck =
      mode === 'accepted_deal'
        ? finalWinCheck >= personalValue
        : d.bankerOffer !== null
          ? finalWinCheck >= d.bankerOffer
          : true;
    ctx.triggerCue(beatBankerCheck || personalValue >= 25000 ? 'dond_case_good' : 'dond_case_bad');
    ctx.broadcast();
  }, 1200);

  d.suspenseTimer = setTimeout(() => {
    d.suspenseTimer = undefined;
    targetCase.opened = true;
    const personalValue = targetCase.value;
    d.openingEndsAt = null;
    d.openingCaseNumber = null;
    d.openingStage = null;
    d.openingRevealedValue = null;

    if (d.variant === 'original') {
      const player =
        ctx.players.find((p) => p.id === d.activePlayerId) || ctx.players[0];
      const finalWin =
        mode === 'accepted_deal' && dealPayout !== undefined ? dealPayout : personalValue;
      if (player) {
        player.score = finalWin;
      }
      const beatBanker =
        mode === 'accepted_deal'
          ? finalWin >= personalValue
          : d.bankerOffer !== null
            ? finalWin >= d.bankerOffer
            : true;
      d.outcomeSummary = {
        headline:
          mode === 'accepted_deal'
            ? `DEAL ACCEPTED: ₱${finalWin.toLocaleString('en-PH')}`
            : `${mode === 'swap' ? 'SWAPPED' : 'KEPT'} CASE #${targetCase.caseNumber}: ₱${finalWin.toLocaleString('en-PH')}`,
        subtext:
          mode === 'accepted_deal'
            ? `Personal Case #${targetCase.caseNumber} held ₱${personalValue.toLocaleString('en-PH')} — ${
                beatBanker ? 'Great Deal!' : 'The Banker won that round!'
              }`
            : `You played all the way to the end and opened ₱${personalValue.toLocaleString('en-PH')}!`,
        totalPot: finalWin,
        personalCaseValue: personalValue,
      };
      ctx.triggerCue(beatBanker || finalWin >= 25000 ? 'victory' : 'dond_case_bad', beatBanker);
    } else if (d.variant === 'syndicate') {
      const finalPot =
        mode === 'accepted_deal' && dealPayout !== undefined ? dealPayout : personalValue;
      finalizeSyndicatePayouts(ctx, finalPot, personalValue, mode);
    }

    ctx.phase = 'game_over';
    ctx.recordHistory();
    ctx.broadcast();
  }, 2950);
}

function finalizeSyndicatePayouts(
  ctx: DondSessionAdapter,
  totalPot: number,
  luckyCaseValue: number,
  mode: 'accepted_deal' | 'keep' | 'swap'
) {
  const d = ctx.dealOrNoDeal;
  if (!d) return;
  const count = Math.max(1, ctx.players.length);
  const baseShare = Math.round(totalPot / count);

  const unopenedBeforeReveal = new Set(
    d.cases
      .filter((c) => !c.opened || c.caseNumber === d.personalCaseNumber)
      .map((c) => c.caseNumber)
  );
  // Side-Bet qualifies when a player's chosen case survived to the Final Two
  const reachedFinalTwo = unopenedBeforeReveal.size <= 2;

  d.sideBetWinners = [];
  for (const p of ctx.players) {
    const sbCase = d.sideBets[p.id];
    const bonusApplied =
      Boolean(d.settings.sideBetEnabled) &&
      reachedFinalTwo &&
      Boolean(sbCase) &&
      unopenedBeforeReveal.has(sbCase);
    const payout = bonusApplied
      ? Math.round(baseShare * (d.settings.sideBetMultiplier || 1.5))
      : baseShare;
    p.score = payout;
    if (sbCase) {
      d.sideBetWinners.push({
        playerId: p.id,
        playerName: p.name,
        caseNumber: sbCase,
        bonusApplied,
        payout,
      });
    }
  }

  d.outcomeSummary = {
    headline:
      mode === 'accepted_deal'
        ? `SYNDICATE DEAL: ₱${totalPot.toLocaleString('en-PH')} SPLIT!`
        : `FINAL REVEAL: ₱${totalPot.toLocaleString('en-PH')} WON!`,
    subtext: `₱${baseShare.toLocaleString('en-PH')} base share per player · Lucky Case #${d.personalCaseNumber} held ₱${luckyCaseValue.toLocaleString('en-PH')}.`,
    totalPot,
    personalCaseValue: luckyCaseValue,
  };
  ctx.triggerCue('victory', true);
}

function finishBriefcaseBattle(ctx: DondSessionAdapter) {
  const d = ctx.dealOrNoDeal;
  if (!d) return;
  clearDondTimers(d);

  const activePlayers = ctx.players.filter(
    (p) => d.battleStates[p.id]?.status === 'active'
  );

  if (activePlayers.length === 0) {
    const sorted = [...ctx.players].sort((a, b) => b.score - a.score);
    const top = sorted[0];
    d.outcomeSummary = {
      headline: top ? `${top.name} Wins Briefcase Battle!` : 'Briefcase Battle Complete!',
      subtext: 'All contestants locked in their Banker Deals!',
      totalPot: top?.score || 0,
      personalCaseValue: null,
    };
    ctx.phase = 'game_over';
    ctx.recordHistory();
    ctx.triggerCue('victory', true);
    ctx.broadcast();
    return;
  }

  // Suspenseful finale opening all remaining active players' personal briefcases
  const lead = activePlayers[0];
  const leadState = d.battleStates[lead.id];
  const leadCaseObj = d.cases.find((c) => c.caseNumber === leadState.claimedCase);
  d.openingCaseNumber = leadState.claimedCase;
  d.openingIsPersonal = true;
  d.openingStage = 'hinging';
  d.openingRevealedValue = null;
  d.openingEndsAt = Date.now() + 2800;
  d.openingByName = activePlayers.map((p) => p.name).join(' & ');
  ctx.phase = 'dond_final_reveal';
  ctx.triggerCue('dond_suspense');
  ctx.broadcast();

  d.revealStageTimer = setTimeout(() => {
    d.revealStageTimer = undefined;
    d.openingStage = 'revealed';
    d.openingRevealedValue = leadCaseObj?.value ?? null;
    ctx.triggerCue('reveal');
    ctx.broadcast();
  }, 1150);

  d.suspenseTimer = setTimeout(() => {
    d.suspenseTimer = undefined;
    for (const p of activePlayers) {
      const st = d.battleStates[p.id];
      const cObj = d.cases.find((c) => c.caseNumber === st.claimedCase);
      if (cObj) {
        cObj.opened = true;
        cObj.revealedOwnerName = p.name;
        st.revealedValue = cObj.value;
        st.finalPayout = cObj.value;
        st.status = 'opened';
        p.score = cObj.value;
      }
    }
    d.openingCaseNumber = null;
    d.openingEndsAt = null;
    d.openingStage = null;
    d.openingRevealedValue = null;
    const sorted = [...ctx.players].sort((a, b) => b.score - a.score);
    const winner = sorted[0];
    d.outcomeSummary = {
      headline: winner
        ? `${winner.name} Wins with ₱${winner.score.toLocaleString('en-PH')}!`
        : 'Briefcase Battle Finale!',
      subtext: 'Remaining personal briefcases have been opened.',
      totalPot: winner?.score || 0,
      personalCaseValue: winner ? d.battleStates[winner.id]?.revealedValue ?? null : null,
    };
    ctx.phase = 'game_over';
    ctx.recordHistory();
    ctx.triggerCue('victory', true);
    ctx.broadcast();
  }, 2400);
}

function resolveSyndicateVotes(ctx: DondSessionAdapter) {
  const d = ctx.dealOrNoDeal;
  if (!d || ctx.phase !== 'dond_offer') return;
  clearDondTimers(d);
  d.voteEndsAt = null;
  d.votesRevealed = true;

  let dealCnt = 0;
  let noDealCnt = 0;
  for (const p of ctx.players) {
    const v = d.dealVotes[p.id];
    if (v === 'deal') dealCnt += 1;
    else if (v === 'no_deal') noDealCnt += 1;
  }

  if (dealCnt > noDealCnt && d.bankerOffer !== null) {
    // Majority rules: Deal!
    revealPersonalCaseFinale(ctx, 'accepted_deal', d.bankerOffer);
    return;
  }

  if (dealCnt === noDealCnt && d.settings.tieBreaker === 'captain') {
    d.awaitingCaptainTieBreak = true;
    ctx.triggerCue('dond_phone_ring');
    ctx.broadcast();
    return;
  }

  // Majority No Deal, or tie defaulting to No Deal
  ctx.triggerCue('reveal');
  advanceToNextRoundOrFinal(ctx);
}

function resolveBattleOfferWindow(ctx: DondSessionAdapter) {
  const d = ctx.dealOrNoDeal;
  if (!d || ctx.phase !== 'dond_offer') return;
  clearDondTimers(d);
  d.voteEndsAt = null;
  for (const p of ctx.players) {
    const st = d.battleStates[p.id];
    if (st && st.status === 'active' && st.dealChoice === null) {
      st.dealChoice = 'no_deal';
    }
  }
  advanceToNextRoundOrFinal(ctx);
}

export function triggerCaseOpen(
  ctx: DondSessionAdapter,
  caseNumber: number,
  openedByName: string
) {
  const d = ctx.dealOrNoDeal;
  if (!d || ctx.phase !== 'dond_picking') return;
  const target = d.cases.find((c) => c.caseNumber === caseNumber);
  if (!target || target.opened) return;
  if (d.variant !== 'briefcase_battle' && caseNumber === d.personalCaseNumber) return;
  if (
    d.variant === 'briefcase_battle' &&
    Object.values(d.battleStates).some(
      (b) => b.status === 'active' && b.claimedCase === caseNumber
    )
  ) {
    return;
  }

  clearDondTimers(d);
  d.openingCaseNumber = caseNumber;
  d.openingIsPersonal = false;
  d.openingStage = 'hinging';
  d.openingRevealedValue = null;
  d.openingEndsAt = Date.now() + 2550;
  d.openingByName = openedByName;
  ctx.phase = 'dond_opening';
  ctx.triggerCue('dond_suspense');
  ctx.broadcast();

  d.revealStageTimer = setTimeout(() => {
    d.revealStageTimer = undefined;
    const remainingBefore = getRemainingValues(d);
    const reaction = classifyOpenedCaseReaction(target.value, remainingBefore);
    d.openingStage = 'revealed';
    d.openingRevealedValue = target.value;
    if (reaction === 'bad') ctx.triggerCue('dond_case_bad');
    else if (reaction === 'good') ctx.triggerCue('dond_case_good');
    else ctx.triggerCue('reveal');
    ctx.broadcast();
  }, 1050);

  d.suspenseTimer = setTimeout(() => {
    d.suspenseTimer = undefined;
    const remainingBefore = getRemainingValues(d);
    target.opened = true;
    const reaction = classifyOpenedCaseReaction(target.value, remainingBefore);
    const prevNonce = d.lastOpenedCase?.nonce || 0;
    d.lastOpenedCase = {
      caseNumber: target.caseNumber,
      value: target.value,
      reaction,
      openedBy: openedByName,
      nonce: prevNonce + 1,
    };
    d.openingCaseNumber = null;
    d.openingEndsAt = null;
    d.openingStage = null;
    d.openingRevealedValue = null;
    d.casesRemainingInRound = Math.max(0, d.casesRemainingInRound - 1);

    const pickableLeft = getPickableCases(d).length;
    if (d.casesRemainingInRound <= 0 || pickableLeft <= (d.variant === 'briefcase_battle' ? 0 : 1)) {
      startBankerOfferPhase(ctx);
      return;
    }

    if (d.variant === 'syndicate') {
      rotateNextSyndicatePicker(ctx);
    } else if (d.variant === 'briefcase_battle') {
      rotateNextBattlePicker(ctx);
    }
    ctx.phase = 'dond_picking';
    ctx.broadcast();
  }, 2550);
}

export function handleDondPlayerAction(
  ctx: DondSessionAdapter,
  player: LivePlayer,
  type: string,
  msg: Record<string, unknown>
): boolean {
  const d = ctx.dealOrNoDeal;
  if (!d) return false;

  if (type === 'player:dond_pick_personal_case') {
    if (ctx.phase !== 'dond_setup' || d.variant !== 'original') return true;
    if (d.activePlayerId && d.activePlayerId !== player.id) return true;
    const caseNum = Number(msg.caseNumber);
    if (!Number.isInteger(caseNum) || caseNum < 1 || caseNum > 26) return true;
    d.activePlayerId = player.id;
    d.personalCaseNumber = caseNum;
    d.currentRoundIndex = 0;
    d.casesRemainingInRound = getRoundQuota(d, 0);
    ctx.phase = 'dond_picking';
    ctx.triggerCue('reveal');
    ctx.broadcast();
    return true;
  }

  if (type === 'player:dond_vote_lucky_case') {
    if (ctx.phase !== 'dond_setup' || d.variant !== 'syndicate') return true;
    const caseNum = Number(msg.caseNumber);
    if (!Number.isInteger(caseNum) || caseNum < 1 || caseNum > 26) return true;
    d.luckyCaseVotes[player.id] = caseNum;
    ctx.broadcast();
    return true;
  }

  if (type === 'player:dond_place_side_bet') {
    if (ctx.phase !== 'dond_setup' || d.variant !== 'syndicate' || !d.settings.sideBetEnabled) {
      return true;
    }
    const caseNum = Number(msg.caseNumber);
    if (!Number.isInteger(caseNum) || caseNum < 1 || caseNum > 26) return true;
    d.sideBets[player.id] = caseNum;
    ctx.broadcast();
    return true;
  }

  if (type === 'player:dond_claim_battle_case') {
    if (ctx.phase !== 'dond_setup' || d.variant !== 'briefcase_battle') return true;
    const caseNum = Number(msg.caseNumber);
    if (!Number.isInteger(caseNum) || caseNum < 1 || caseNum > 26) return true;
    const takenByOther = Object.entries(d.battleStates).some(
      ([pid, st]) => pid !== player.id && st.claimedCase === caseNum
    );
    if (takenByOther) {
      ctx.sendToPlayer(player.id, {
        type: 'dond_notice',
        message: 'That briefcase has already been claimed by another player. Pick another!',
      });
      return true;
    }
    if (!d.battleStates[player.id]) {
      ensureDondPlayerInit(ctx, player);
    }
    d.battleStates[player.id].claimedCase = caseNum;
    ctx.broadcast();
    return true;
  }

  if (type === 'player:dond_open_case') {
    if (ctx.phase !== 'dond_picking') return true;
    if (d.variant === 'original') {
      if (d.activePlayerId && d.activePlayerId !== player.id) return true;
    } else if (d.variant === 'syndicate') {
      if (d.activePlayerId && d.activePlayerId !== player.id) return true;
    } else if (d.variant === 'briefcase_battle') {
      if (d.battleStates[player.id]?.status !== 'active') return true;
      if (d.activePlayerId && d.activePlayerId !== player.id) return true;
    }
    const caseNum = Number(msg.caseNumber);
    triggerCaseOpen(ctx, caseNum, player.name);
    return true;
  }

  if (type === 'player:dond_respond_offer') {
    if (d.variant !== 'original') return true;
    if (d.activePlayerId && d.activePlayerId !== player.id) return true;
    const choice = String(msg.choice || '');
    if (ctx.phase === 'dond_offer' && d.bankerOffer !== null) {
      if (choice === 'deal') {
        revealPersonalCaseFinale(ctx, 'accepted_deal', d.bankerOffer);
      } else if (choice === 'no_deal') {
        advanceToNextRoundOrFinal(ctx);
      }
    } else if (ctx.phase === 'dond_final_choice') {
      if (choice === 'keep' || choice === 'swap') {
        revealPersonalCaseFinale(ctx, choice);
      }
    }
    return true;
  }

  if (type === 'player:dond_cast_vote') {
    if (ctx.phase !== 'dond_offer' || d.variant !== 'syndicate' || d.votesRevealed) return true;
    const vote = msg.vote === 'deal' ? 'deal' : msg.vote === 'no_deal' ? 'no_deal' : null;
    if (!vote) return true;
    d.dealVotes[player.id] = vote;
    const allVoted =
      ctx.players.length > 0 &&
      ctx.players.every((p) => d.dealVotes[p.id] === 'deal' || d.dealVotes[p.id] === 'no_deal');
    if (allVoted) {
      resolveSyndicateVotes(ctx);
    } else {
      ctx.broadcast();
    }
    return true;
  }

  if (type === 'player:dond_captain_tiebreak') {
    if (
      ctx.phase !== 'dond_offer' ||
      d.variant !== 'syndicate' ||
      !d.awaitingCaptainTieBreak ||
      d.teamCaptainPlayerId !== player.id
    ) {
      return true;
    }
    const choice = msg.choice === 'deal' ? 'deal' : 'no_deal';
    d.awaitingCaptainTieBreak = false;
    if (choice === 'deal' && d.bankerOffer !== null) {
      revealPersonalCaseFinale(ctx, 'accepted_deal', d.bankerOffer);
    } else {
      advanceToNextRoundOrFinal(ctx);
    }
    return true;
  }

  if (type === 'player:dond_battle_decision') {
    if (ctx.phase !== 'dond_offer' || d.variant !== 'briefcase_battle') return true;
    const st = d.battleStates[player.id];
    if (!st || st.status !== 'active' || st.offer === null) return true;
    const choice = msg.choice === 'deal' ? 'deal' : msg.choice === 'no_deal' ? 'no_deal' : null;
    if (!choice) return true;

    st.dealChoice = choice;
    if (choice === 'deal') {
      // THE CATCH: Taking a Deal immediately locks payout AND opens their personal case on main board!
      st.status = 'dealt';
      st.finalPayout = st.offer;
      player.score = st.offer;
      const cObj = d.cases.find((c) => c.caseNumber === st.claimedCase);
      if (cObj && !cObj.opened) {
        const remainingBefore = getRemainingValues(d);
        cObj.opened = true;
        cObj.revealedOwnerName = player.name;
        st.revealedValue = cObj.value;
        const reaction = classifyOpenedCaseReaction(cObj.value, remainingBefore);
        const prevNonce = d.lastOpenedCase?.nonce || 0;
        d.lastOpenedCase = {
          caseNumber: cObj.caseNumber,
          value: cObj.value,
          reaction,
          openedBy: `${player.name} (DEAL EXIT)`,
          nonce: prevNonce + 1,
        };
        ctx.triggerCue(
          reaction === 'bad' ? 'dond_case_bad' : reaction === 'good' ? 'dond_case_good' : 'reveal'
        );
      }
    }

    const stillUndecided = ctx.players.some(
      (p) => d.battleStates[p.id]?.status === 'active' && d.battleStates[p.id]?.dealChoice === null
    );
    if (!stillUndecided) {
      resolveBattleOfferWindow(ctx);
    } else {
      ctx.broadcast();
    }
    return true;
  }

  return false;
}

export function handleDondHostAction(
  ctx: DondSessionAdapter,
  type: string,
  msg: Record<string, unknown>
): boolean {
  const d = ctx.dealOrNoDeal;
  if (!d) return false;

  switch (type) {
    case 'host:dond_select_active_player': {
      const pid = String(msg.playerId || '');
      if (ctx.players.some((p) => p.id === pid)) {
        d.activePlayerId = pid;
        ctx.broadcast();
      }
      return true;
    }

    case 'host:dond_pick_personal_case': {
      if (ctx.phase !== 'dond_setup' || d.variant !== 'original') return true;
      const caseNum = Number(msg.caseNumber);
      if (!Number.isInteger(caseNum) || caseNum < 1 || caseNum > 26) return true;
      d.personalCaseNumber = caseNum;
      d.currentRoundIndex = 0;
      d.casesRemainingInRound = getRoundQuota(d, 0);
      ctx.phase = 'dond_picking';
      ctx.triggerCue('reveal');
      ctx.broadcast();
      return true;
    }

    case 'host:dond_lock_setup': {
      if (ctx.phase !== 'dond_setup') return true;
      if (d.variant === 'syndicate') {
        const forced = msg.caseNumber ? Number(msg.caseNumber) : undefined;
        resolveSyndicateSetup(ctx, forced);
      } else if (d.variant === 'briefcase_battle') {
        resolveBattleSetup(ctx);
      } else if (d.variant === 'original') {
        const forced = msg.caseNumber ? Number(msg.caseNumber) : Math.floor(Math.random() * 26) + 1;
        d.personalCaseNumber = forced;
        d.currentRoundIndex = 0;
        d.casesRemainingInRound = getRoundQuota(d, 0);
        ctx.phase = 'dond_picking';
        ctx.triggerCue('reveal');
        ctx.broadcast();
      }
      return true;
    }

    case 'host:dond_open_case': {
      if (ctx.phase !== 'dond_picking') return true;
      const caseNum = Number(msg.caseNumber);
      const actor = ctx.players.find((p) => p.id === d.activePlayerId);
      triggerCaseOpen(ctx, caseNum, actor ? actor.name : 'Host');
      return true;
    }

    case 'host:dond_end_round': {
      if (ctx.phase === 'dond_picking') {
        startBankerOfferPhase(ctx);
      } else if (ctx.phase === 'dond_offer') {
        if (d.variant === 'syndicate') {
          resolveSyndicateVotes(ctx);
        } else if (d.variant === 'briefcase_battle') {
          resolveBattleOfferWindow(ctx);
        } else {
          advanceToNextRoundOrFinal(ctx);
        }
      } else if (ctx.phase === 'dond_final_choice') {
        revealPersonalCaseFinale(ctx, 'keep');
      }
      return true;
    }

    case 'host:dond_respond_offer': {
      const choice = String(msg.choice || '');
      if (d.variant === 'original') {
        if (ctx.phase === 'dond_offer' && d.bankerOffer !== null) {
          if (choice === 'deal') revealPersonalCaseFinale(ctx, 'accepted_deal', d.bankerOffer);
          else advanceToNextRoundOrFinal(ctx);
        } else if (ctx.phase === 'dond_final_choice') {
          revealPersonalCaseFinale(ctx, choice === 'swap' ? 'swap' : 'keep');
        }
      } else if (d.variant === 'syndicate') {
        if (ctx.phase === 'dond_offer' && d.awaitingCaptainTieBreak) {
          d.awaitingCaptainTieBreak = false;
          if (choice === 'deal' && d.bankerOffer !== null) {
            revealPersonalCaseFinale(ctx, 'accepted_deal', d.bankerOffer);
          } else {
            advanceToNextRoundOrFinal(ctx);
          }
        } else if (ctx.phase === 'dond_final_choice') {
          revealPersonalCaseFinale(ctx, choice === 'swap' ? 'swap' : 'keep');
        }
      }
      return true;
    }

    case 'host:dond_resolve_votes': {
      if (ctx.phase === 'dond_offer') {
        if (d.variant === 'syndicate') resolveSyndicateVotes(ctx);
        else if (d.variant === 'briefcase_battle') resolveBattleOfferWindow(ctx);
      }
      return true;
    }
  }

  return false;
}

export function buildDondPublicView(
  ctx: DondSessionAdapter,
  viewerPlayerId?: string
): DealOrNoDealLiveState | undefined {
  const d = ctx.dealOrNoDeal;
  if (!d) return undefined;

  const unopenedCounts = new Map<number, number>();
  for (const c of d.cases) {
    if (!c.opened) {
      unopenedCounts.set(c.value, (unopenedCounts.get(c.value) || 0) + 1);
    }
  }
  const ladder = d.sortedBoardValues.map((amount) => {
    const rem = unopenedCounts.get(amount) || 0;
    if (rem > 0) {
      unopenedCounts.set(amount, rem - 1);
      return { amount, remaining: true };
    }
    return { amount, remaining: false };
  });

  const activeSealed = new Set(
    d.variant === 'briefcase_battle'
      ? Object.values(d.battleStates)
          .filter((b) => b.status === 'active' && b.claimedCase !== null)
          .map((b) => b.claimedCase!)
      : []
  );

  const cases = d.cases.map((c) => {
    const isPersonal =
      d.variant === 'briefcase_battle'
        ? (viewerPlayerId ? d.battleStates[viewerPlayerId]?.claimedCase === c.caseNumber : false) ||
          activeSealed.has(c.caseNumber)
        : d.personalCaseNumber === c.caseNumber;
    return {
      caseNumber: c.caseNumber,
      opened: c.opened,
      value: c.opened ? c.value : null,
      isPersonalOrLucky: isPersonal,
      revealedOwnerName: c.revealedOwnerName,
    };
  });

  let dealVotesCount = 0;
  let noDealVotesCount = 0;
  for (const p of ctx.players) {
    const v = d.dealVotes[p.id];
    if (v === 'deal') dealVotesCount += 1;
    else if (v === 'no_deal') noDealVotesCount += 1;
  }

  const battleRoster: DealOrNoDealBattleRosterEntry[] =
    d.variant === 'briefcase_battle'
      ? ctx.players.map((p) => {
          const st = d.battleStates[p.id];
          return {
            playerId: p.id,
            playerName: p.name,
            hasClaimedCase: Boolean(st?.claimedCase),
            status: st?.status || 'picking',
            dealChoice: st?.dealChoice || null,
            revealedCaseNumber:
              st && (st.status === 'dealt' || st.status === 'opened' || ctx.phase === 'game_over')
                ? st.claimedCase
                : null,
            revealedValue: st?.revealedValue ?? null,
            finalPayout: st?.finalPayout || p.score,
          };
        })
      : [];

  const myBattle = viewerPlayerId ? d.battleStates[viewerPlayerId] : undefined;
  const activePlayer = ctx.players.find((p) => p.id === d.activePlayerId);
  const captainPlayer = ctx.players.find((p) => p.id === d.teamCaptainPlayerId);

  return {
    variant: d.variant,
    settings: d.settings,
    cases,
    ladder,
    currentRoundIndex: d.currentRoundIndex,
    casesRemainingInRound: d.casesRemainingInRound,
    personalCaseNumber: d.personalCaseNumber,
    activePlayerId: d.activePlayerId,
    activePlayerName: activePlayer?.name || null,
    teamCaptainPlayerId: d.teamCaptainPlayerId,
    teamCaptainPlayerName: captainPlayer?.name || null,
    openingCaseNumber: d.openingCaseNumber,
    openingIsPersonal: d.openingIsPersonal,
    openingEndsAt: d.openingEndsAt,
    openingStage: d.openingStage,
    openingRevealedValue: d.openingRevealedValue,
    openingByName: d.openingByName,
    lastOpenedCase: d.lastOpenedCase,
    bankerOffer: d.bankerOffer,
    offerFlashNonce: d.offerFlashNonce,
    bankerPhoneRinging: d.bankerPhoneRinging,
    offerHistory: d.offerHistory,
    luckyCaseVotes: d.luckyCaseVotes,
    voteEndsAt: d.voteEndsAt,
    dealVotesCount,
    noDealVotesCount,
    totalEligibleVoters: ctx.players.length,
    votesRevealed: d.votesRevealed,
    revealedDealVotes: d.votesRevealed ? d.dealVotes : null,
    awaitingCaptainTieBreak: d.awaitingCaptainTieBreak,
    myVote: viewerPlayerId ? d.dealVotes[viewerPlayerId] || null : null,
    mySideBetCase: viewerPlayerId ? d.sideBets[viewerPlayerId] || null : null,
    sideBetWinners: d.sideBetWinners,
    myClaimedCase: myBattle?.claimedCase ?? null,
    myPrivateOffer: myBattle?.offer ?? null,
    myBattleStatus: myBattle?.status ?? null,
    myBattleDecision: myBattle?.dealChoice ?? null,
    battleRoster,
    outcomeSummary: d.outcomeSummary,
  };
}
