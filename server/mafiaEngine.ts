import type {
  GameTemplate,
  LivePlayer,
  MafiaAlignment,
  MafiaLiveState,
  MafiaNightLogEntry,
  MafiaNightStage,
  MafiaPublicPlayerEntry,
  MafiaRoleId,
  MafiaSettings,
  MafiaVoteBreakdownEntry,
  SessionPhase,
  SoundEffectName,
} from '../src/types.ts';
import {
  DEFAULT_MAFIA_SETTINGS,
  getEffectiveMafiaCount,
  getMafiaFactionNames,
  getMafiaRolePresentation,
  getRecommendedMafiaCount,
} from '../src/utils/mafia.ts';

export interface InternalMafiaPlayerState {
  playerId: string;
  playerName: string;
  role: MafiaRoleId;
  alignment: MafiaAlignment;
  alive: boolean;
  roleReady: boolean;
  eliminatedRound: number | null;
  eliminatedReason: 'night' | 'vote' | 'vigilante' | 'hunter_revenge' | null;
  lastDoctorTargetId: string | null;
  vigilanteShotUsed: boolean;
  detectiveHistory: {
    round: number;
    targetId: string;
    targetName: string;
    verdict: 'mafia' | 'town';
  }[];
}

export interface InternalMafiaRuntime {
  settings: MafiaSettings;
  roundNumber: number;
  nightStage: MafiaNightStage | null;
  pendingRevengeHunterId: string | null;
  playerStates: Record<string, InternalMafiaPlayerState>;
  narration: {
    nonce: number;
    text: string;
    tone: 'night' | 'morning' | 'tension' | 'victory';
    timestamp: number;
  } | null;
  // Current night actions
  mafiaSelections: Record<string, string | null>;
  mafiaConfirmedIds: Set<string>;
  mafiaTargetId: string | null;
  doctorTargetId: string | null;
  doctorActed: boolean;
  detectiveTargetId: string | null;
  detectiveResult: {
    targetPlayerId: string;
    targetName: string;
    verdict: 'mafia' | 'town';
  } | null;
  detectiveActed: boolean;
  vigilanteTargetId: string | null;
  vigilanteActed: boolean;
  // Day discussion & voting
  skipVotePlayerIds: Set<string>;
  votingStage: 'primary' | 'runoff' | null;
  runoffCandidateIds: string[];
  dayVotes: Record<string, string>; // voterId -> targetId | 'abstain'
  voteBreakdown: MafiaVoteBreakdownEntry[] | null;
  voteOutcomeSummary: {
    eliminatedPlayerId: string | null;
    eliminatedPlayerName: string | null;
    eliminatedRole: MafiaRoleId | null;
    isTie: boolean;
    tiedNames: string[];
    message: string;
  } | null;
  morningSummary: {
    headline: string;
    detail: string;
    casualties: { playerId: string; playerName: string; role: MafiaRoleId }[];
    savedByDoctor: boolean;
  } | null;
  winnerFaction: 'town' | 'mafia' | 'jester' | null;
  winnerHeadline: string | null;
  nightLog: MafiaNightLogEntry[];
  timerEndsAt: number | null;
  timerDurationSec: number;
  phaseTimer?: NodeJS.Timeout;
}

export interface MafiaSessionAdapter {
  pin: string;
  phase: SessionPhase;
  players: LivePlayer[];
  mafiaWerewolf?: InternalMafiaRuntime;
  triggerCue: (effect: SoundEffectName, withConfetti?: boolean) => void;
  broadcast: () => void;
  sendToPlayer: (playerId: string, payload: Record<string, unknown>) => void;
  recordHistory: () => void;
}

function sanitizeMafiaSettings(raw?: Partial<MafiaSettings>): MafiaSettings {
  return {
    theme: raw?.theme === 'werewolf' ? 'werewolf' : 'mafia',
    mafiaCount:
      typeof raw?.mafiaCount === 'number' && Number.isFinite(raw.mafiaCount) && raw.mafiaCount >= 1
        ? Math.round(raw.mafiaCount)
        : null,
    enableDoctor: raw?.enableDoctor ?? DEFAULT_MAFIA_SETTINGS.enableDoctor,
    doctorCanSelfHeal: raw?.doctorCanSelfHeal ?? DEFAULT_MAFIA_SETTINGS.doctorCanSelfHeal,
    doctorNoConsecutiveRepeat:
      raw?.doctorNoConsecutiveRepeat ?? DEFAULT_MAFIA_SETTINGS.doctorNoConsecutiveRepeat,
    enableDetective: raw?.enableDetective ?? DEFAULT_MAFIA_SETTINGS.enableDetective,
    enableVigilante: raw?.enableVigilante ?? DEFAULT_MAFIA_SETTINGS.enableVigilante,
    vigilanteMode: raw?.vigilanteMode === 'on_death' ? 'on_death' : 'night_shot',
    enableJester: raw?.enableJester ?? DEFAULT_MAFIA_SETTINGS.enableJester,
    discussionTimerSec:
      raw?.discussionTimerSec && raw.discussionTimerSec >= 30
        ? Math.min(600, Math.round(raw.discussionTimerSec))
        : DEFAULT_MAFIA_SETTINGS.discussionTimerSec,
    nightActionTimeoutSec:
      raw?.nightActionTimeoutSec && raw.nightActionTimeoutSec >= 10
        ? Math.min(90, Math.round(raw.nightActionTimeoutSec))
        : DEFAULT_MAFIA_SETTINGS.nightActionTimeoutSec,
    votingTimerSec:
      raw?.votingTimerSec && raw.votingTimerSec >= 15
        ? Math.min(180, Math.round(raw.votingTimerSec))
        : DEFAULT_MAFIA_SETTINGS.votingTimerSec,
    tieRule: raw?.tieRule === 'no_elimination' ? 'no_elimination' : 'runoff',
    voiceModeratorEnabled:
      raw?.voiceModeratorEnabled ?? DEFAULT_MAFIA_SETTINGS.voiceModeratorEnabled,
  };
}

export function createMafiaRuntime(config?: GameTemplate['mafiaWerewolf']): InternalMafiaRuntime {
  return {
    settings: sanitizeMafiaSettings(config?.settings),
    roundNumber: 0,
    nightStage: null,
    pendingRevengeHunterId: null,
    playerStates: {},
    narration: null,
    mafiaSelections: {},
    mafiaConfirmedIds: new Set<string>(),
    mafiaTargetId: null,
    doctorTargetId: null,
    doctorActed: false,
    detectiveTargetId: null,
    detectiveResult: null,
    detectiveActed: false,
    vigilanteTargetId: null,
    vigilanteActed: false,
    skipVotePlayerIds: new Set<string>(),
    votingStage: null,
    runoffCandidateIds: [],
    dayVotes: {},
    voteBreakdown: null,
    voteOutcomeSummary: null,
    morningSummary: null,
    winnerFaction: null,
    winnerHeadline: null,
    nightLog: [],
    timerEndsAt: null,
    timerDurationSec: 0,
  };
}

export function clearMafiaTimers(runtime?: InternalMafiaRuntime) {
  if (!runtime) return;
  if (runtime.phaseTimer) {
    clearTimeout(runtime.phaseTimer);
    runtime.phaseTimer = undefined;
  }
}

function setNarration(
  m: InternalMafiaRuntime,
  text: string,
  tone: 'night' | 'morning' | 'tension' | 'victory'
) {
  const prevNonce = m.narration?.nonce || 0;
  m.narration = {
    nonce: prevNonce + 1,
    text,
    tone,
    timestamp: Date.now(),
  };
}

function shuffleArray<T>(arr: T[]): T[] {
  const copy = [...arr];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

export function ensureMafiaPlayerInit(adapter: MafiaSessionAdapter, player: LivePlayer) {
  const m = adapter.mafiaWerewolf;
  if (!m) return;
  if (m.playerStates[player.id]) {
    m.playerStates[player.id].playerName = player.name;
    return;
  }

  const gameInProgress = adapter.phase !== 'lobby';
  m.playerStates[player.id] = {
    playerId: player.id,
    playerName: player.name,
    role: 'townsperson',
    alignment: 'town',
    alive: !gameInProgress,
    roleReady: gameInProgress,
    eliminatedRound: gameInProgress ? Math.max(1, m.roundNumber) : null,
    eliminatedReason: null,
    lastDoctorTargetId: null,
    vigilanteShotUsed: false,
    detectiveHistory: [],
  };
}

function getLivingStates(m: InternalMafiaRuntime): InternalMafiaPlayerState[] {
  return Object.values(m.playerStates).filter((p) => p.alive);
}

function getLivingByRole(m: InternalMafiaRuntime, role: MafiaRoleId): InternalMafiaPlayerState[] {
  return Object.values(m.playerStates).filter((p) => p.alive && p.role === role);
}

function resolveWinner(
  adapter: MafiaSessionAdapter,
  jesterVotedOutName?: string
): boolean {
  const m = adapter.mafiaWerewolf;
  if (!m) return false;
  const f = getMafiaFactionNames(m.settings.theme);

  if (jesterVotedOutName) {
    clearMafiaTimers(m);
    m.winnerFaction = 'jester';
    m.winnerHeadline = `${jesterVotedOutName} (${f.jesterName}) tricked ${f.goodTeam} and wins solo!`;
    setNarration(
      m,
      `Shocking twist! ${jesterVotedOutName} was the ${f.jesterName} and tricked everyone into voting them out. The ${f.jesterName} wins!`,
      'victory'
    );
    for (const lp of adapter.players) {
      const ps = m.playerStates[lp.id];
      lp.score = ps?.role === 'jester' ? 1500 : 0;
    }
    adapter.phase = 'game_over';
    adapter.triggerCue('victory', true);
    adapter.recordHistory();
    adapter.broadcast();
    return true;
  }

  const living = getLivingStates(m);
  const livingMafia = living.filter((p) => p.alignment === 'mafia');
  const livingNonMafia = living.filter((p) => p.alignment !== 'mafia');

  if (livingMafia.length === 0) {
    clearMafiaTimers(m);
    m.winnerFaction = 'town';
    m.winnerHeadline = `${f.goodTeam} Wins! Every hidden ${f.evilSingular} has been eliminated.`;
    setNarration(
      m,
      `${f.goodTeam} is victorious! All ${f.evilPlural} have been eliminated.`,
      'victory'
    );
    for (const lp of adapter.players) {
      const ps = m.playerStates[lp.id];
      lp.score = ps?.alignment === 'town' ? (ps.alive ? 1000 : 500) : 0;
    }
    adapter.phase = 'game_over';
    adapter.triggerCue('victory', true);
    adapter.recordHistory();
    adapter.broadcast();
    return true;
  }

  if (livingMafia.length >= livingNonMafia.length) {
    clearMafiaTimers(m);
    m.winnerFaction = 'mafia';
    m.winnerHeadline = `${f.evilPlural} Win! ${f.evilTeam} now controls ${f.goodTeam.toLowerCase()}.`;
    setNarration(
      m,
      `Darkness prevails! The ${f.evilPlural} now equal or outnumber ${f.goodTeam.toLowerCase()} and claim victory!`,
      'victory'
    );
    for (const lp of adapter.players) {
      const ps = m.playerStates[lp.id];
      lp.score = ps?.alignment === 'mafia' ? (ps.alive ? 1200 : 700) : 0;
    }
    adapter.phase = 'game_over';
    adapter.triggerCue('sad_trombone', false);
    adapter.recordHistory();
    adapter.broadcast();
    return true;
  }

  return false;
}

export function startMafiaGame(adapter: MafiaSessionAdapter) {
  const m = adapter.mafiaWerewolf;
  if (!m) return;
  if (adapter.players.length < 3) return;
  clearMafiaTimers(m);

  // Reset runtime state
  m.roundNumber = 0;
  m.nightStage = null;
  m.pendingRevengeHunterId = null;
  m.winnerFaction = null;
  m.winnerHeadline = null;
  m.nightLog = [];
  m.voteBreakdown = null;
  m.voteOutcomeSummary = null;
  m.morningSummary = null;

  const shuffledPlayers = shuffleArray(adapter.players);
  const count = shuffledPlayers.length;
  const mafiaCount = getEffectiveMafiaCount(count, m.settings.mafiaCount);

  const rolesDeck: MafiaRoleId[] = [];
  for (let i = 0; i < mafiaCount; i++) rolesDeck.push('mafia');
  if (m.settings.enableDoctor && rolesDeck.length < count) rolesDeck.push('doctor');
  if (m.settings.enableDetective && rolesDeck.length < count) rolesDeck.push('detective');
  if (m.settings.enableVigilante && rolesDeck.length < count) rolesDeck.push('vigilante');
  if (m.settings.enableJester && rolesDeck.length < count) rolesDeck.push('jester');
  while (rolesDeck.length < count) rolesDeck.push('townsperson');

  const f = getMafiaFactionNames(m.settings.theme);
  m.playerStates = {};

  shuffledPlayers.forEach((p, idx) => {
    const role = rolesDeck[idx] || 'townsperson';
    const pres = getMafiaRolePresentation(role, m.settings.theme);
    p.score = 0;
    m.playerStates[p.id] = {
      playerId: p.id,
      playerName: p.name,
      role,
      alignment: pres.alignment,
      alive: true,
      roleReady: false,
      eliminatedRound: null,
      eliminatedReason: null,
      lastDoctorTargetId: null,
      vigilanteShotUsed: false,
      detectiveHistory: [],
    };
  });

  setNarration(
    m,
    `Roles have been dealt in secret. Check your phone to reveal your identity, then tap Ready when set for Night One in ${f.goodTeam}.`,
    'tension'
  );
  adapter.phase = 'mafia_role_reveal';
  adapter.triggerCue('reveal');
  adapter.broadcast();
}

function scheduleNightTimer(adapter: MafiaSessionAdapter, durationMs: number, fn: () => void) {
  const m = adapter.mafiaWerewolf;
  if (!m) return;
  clearMafiaTimers(m);
  m.timerDurationSec = Math.round(durationMs / 1000);
  m.timerEndsAt = Date.now() + durationMs;
  m.phaseTimer = setTimeout(fn, durationMs);
}

export function startNightPhase(adapter: MafiaSessionAdapter) {
  const m = adapter.mafiaWerewolf;
  if (!m) return;
  clearMafiaTimers(m);

  m.roundNumber += 1;
  m.nightStage = 'sleep';
  m.pendingRevengeHunterId = null;
  m.mafiaSelections = {};
  m.mafiaConfirmedIds = new Set<string>();
  m.mafiaTargetId = null;
  m.doctorTargetId = null;
  m.doctorActed = false;
  m.detectiveTargetId = null;
  m.detectiveResult = null;
  m.detectiveActed = false;
  m.vigilanteTargetId = null;
  m.vigilanteActed = false;
  m.skipVotePlayerIds = new Set<string>();
  m.votingStage = null;
  m.runoffCandidateIds = [];
  m.dayVotes = {};
  m.voteBreakdown = null;
  m.voteOutcomeSummary = null;
  m.morningSummary = null;

  const f = getMafiaFactionNames(m.settings.theme);
  adapter.phase = 'mafia_night';
  setNarration(
    m,
    `Night ${m.roundNumber} falls on ${f.goodTeam.toLowerCase()}. Everyone, close your eyes and put your heads down.`,
    'night'
  );
  adapter.triggerCue('mafia_night');

  scheduleNightTimer(adapter, 4500, () => advanceToMafiaTurn(adapter));
  adapter.broadcast();
}

function advanceToMafiaTurn(adapter: MafiaSessionAdapter) {
  const m = adapter.mafiaWerewolf;
  if (!m || adapter.phase !== 'mafia_night') return;

  const livingMafia = getLivingByRole(m, 'mafia');
  if (livingMafia.length === 0) {
    advanceToDoctorTurn(adapter);
    return;
  }

  const f = getMafiaFactionNames(m.settings.theme);
  m.nightStage = 'mafia_turn';
  m.mafiaSelections = {};
  m.mafiaConfirmedIds = new Set<string>();
  setNarration(
    m,
    `${f.evilPlural}, open your eyes and choose your target on your phones.`,
    'night'
  );

  scheduleNightTimer(adapter, m.settings.nightActionTimeoutSec * 1000, () =>
    finalizeMafiaTurn(adapter)
  );
  adapter.broadcast();
}

function finalizeMafiaTurn(adapter: MafiaSessionAdapter) {
  const m = adapter.mafiaWerewolf;
  if (!m || adapter.phase !== 'mafia_night' || m.nightStage !== 'mafia_turn') return;
  clearMafiaTimers(m);

  // Pick unified target if agreed, else majority/latest selection among living mafia
  const counts = new Map<string, number>();
  for (const ps of getLivingByRole(m, 'mafia')) {
    const sel = m.mafiaSelections[ps.playerId];
    if (sel && m.playerStates[sel]?.alive) {
      counts.set(sel, (counts.get(sel) || 0) + 1);
    }
  }
  let chosen: string | null = null;
  let bestCount = 0;
  for (const [tid, c] of counts.entries()) {
    if (c > bestCount) {
      bestCount = c;
      chosen = tid;
    }
  }
  m.mafiaTargetId = chosen;

  const f = getMafiaFactionNames(m.settings.theme);
  setNarration(m, `${f.evilPlural}, close your eyes.`, 'night');
  m.timerEndsAt = null;
  adapter.broadcast();

  scheduleNightTimer(adapter, 2600, () => advanceToDoctorTurn(adapter));
}

function advanceToDoctorTurn(adapter: MafiaSessionAdapter) {
  const m = adapter.mafiaWerewolf;
  if (!m || adapter.phase !== 'mafia_night') return;

  const livingDoctors = m.settings.enableDoctor ? getLivingByRole(m, 'doctor') : [];
  if (livingDoctors.length === 0) {
    advanceToDetectiveTurn(adapter);
    return;
  }

  const f = getMafiaFactionNames(m.settings.theme);
  m.nightStage = 'doctor_turn';
  setNarration(
    m,
    `${f.doctorName}, open your eyes and choose one player to protect tonight.`,
    'night'
  );

  scheduleNightTimer(adapter, m.settings.nightActionTimeoutSec * 1000, () =>
    finalizeDoctorTurn(adapter)
  );
  adapter.broadcast();
}

function finalizeDoctorTurn(adapter: MafiaSessionAdapter) {
  const m = adapter.mafiaWerewolf;
  if (!m || adapter.phase !== 'mafia_night' || m.nightStage !== 'doctor_turn') return;
  clearMafiaTimers(m);

  const livingDoctors = getLivingByRole(m, 'doctor');
  if (livingDoctors.length > 0 && m.doctorTargetId) {
    livingDoctors[0].lastDoctorTargetId = m.doctorTargetId;
  }

  const f = getMafiaFactionNames(m.settings.theme);
  setNarration(m, `${f.doctorName}, close your eyes.`, 'night');
  m.timerEndsAt = null;
  adapter.broadcast();

  scheduleNightTimer(adapter, 2400, () => advanceToDetectiveTurn(adapter));
}

function advanceToDetectiveTurn(adapter: MafiaSessionAdapter) {
  const m = adapter.mafiaWerewolf;
  if (!m || adapter.phase !== 'mafia_night') return;

  const livingDetectives = m.settings.enableDetective ? getLivingByRole(m, 'detective') : [];
  if (livingDetectives.length === 0) {
    advanceToVigilanteTurn(adapter);
    return;
  }

  const f = getMafiaFactionNames(m.settings.theme);
  m.nightStage = 'detective_turn';
  setNarration(
    m,
    `${f.detectiveName}, open your eyes and choose one player to investigate.`,
    'night'
  );

  scheduleNightTimer(adapter, m.settings.nightActionTimeoutSec * 1000, () =>
    finalizeDetectiveTurn(adapter)
  );
  adapter.broadcast();
}

function finalizeDetectiveTurn(adapter: MafiaSessionAdapter) {
  const m = adapter.mafiaWerewolf;
  if (!m || adapter.phase !== 'mafia_night' || m.nightStage !== 'detective_turn') return;
  clearMafiaTimers(m);

  const f = getMafiaFactionNames(m.settings.theme);
  setNarration(m, `${f.detectiveName}, close your eyes.`, 'night');
  m.timerEndsAt = null;
  adapter.broadcast();

  scheduleNightTimer(adapter, 2400, () => advanceToVigilanteTurn(adapter));
}

function advanceToVigilanteTurn(adapter: MafiaSessionAdapter) {
  const m = adapter.mafiaWerewolf;
  if (!m || adapter.phase !== 'mafia_night') return;

  const livingVigs =
    m.settings.enableVigilante && m.settings.vigilanteMode === 'night_shot'
      ? getLivingByRole(m, 'vigilante').filter((v) => !v.vigilanteShotUsed)
      : [];
  if (livingVigs.length === 0) {
    resolveNightPhase(adapter);
    return;
  }

  const f = getMafiaFactionNames(m.settings.theme);
  m.nightStage = 'vigilante_turn';
  setNarration(
    m,
    `${f.vigilanteName}, open your eyes. Take your one-time shot or hold your fire.`,
    'night'
  );

  scheduleNightTimer(adapter, m.settings.nightActionTimeoutSec * 1000, () =>
    finalizeVigilanteTurn(adapter)
  );
  adapter.broadcast();
}

function finalizeVigilanteTurn(adapter: MafiaSessionAdapter) {
  const m = adapter.mafiaWerewolf;
  if (!m || adapter.phase !== 'mafia_night' || m.nightStage !== 'vigilante_turn') return;
  clearMafiaTimers(m);

  const f = getMafiaFactionNames(m.settings.theme);
  setNarration(m, `${f.vigilanteName}, close your eyes.`, 'night');
  m.timerEndsAt = null;
  adapter.broadcast();

  scheduleNightTimer(adapter, 2200, () => resolveNightPhase(adapter));
}

function resolveNightPhase(adapter: MafiaSessionAdapter) {
  const m = adapter.mafiaWerewolf;
  if (!m) return;
  clearMafiaTimers(m);
  m.nightStage = 'resolution';

  const f = getMafiaFactionNames(m.settings.theme);
  const casualties: { playerId: string; playerName: string; role: MafiaRoleId; cause: string }[] = [];
  let savedByDoctor = false;

  if (m.mafiaTargetId && m.playerStates[m.mafiaTargetId]?.alive) {
    if (m.doctorTargetId === m.mafiaTargetId) {
      savedByDoctor = true;
    } else {
      const victim = m.playerStates[m.mafiaTargetId];
      victim.alive = false;
      victim.eliminatedRound = m.roundNumber;
      victim.eliminatedReason = 'night';
      casualties.push({
        playerId: victim.playerId,
        playerName: victim.playerName,
        role: victim.role,
        cause: `Eliminated by ${f.evilPlural}`,
      });
    }
  }

  if (m.vigilanteTargetId && m.playerStates[m.vigilanteTargetId]?.alive) {
    if (m.doctorTargetId === m.vigilanteTargetId) {
      savedByDoctor = true;
    } else {
      const target = m.playerStates[m.vigilanteTargetId];
      target.alive = false;
      target.eliminatedRound = m.roundNumber;
      target.eliminatedReason = 'vigilante';
      casualties.push({
        playerId: target.playerId,
        playerName: target.playerName,
        role: target.role,
        cause: `Shot by ${f.vigilanteName}`,
      });
    }
  }

  m.nightLog.push({
    round: m.roundNumber,
    mafiaTargetName: m.mafiaTargetId ? m.playerStates[m.mafiaTargetId]?.playerName || null : null,
    doctorSavedName: m.doctorTargetId ? m.playerStates[m.doctorTargetId]?.playerName || null : null,
    wasSaved: savedByDoctor,
    detectiveTargetName: m.detectiveTargetId
      ? m.playerStates[m.detectiveTargetId]?.playerName || null
      : null,
    detectiveVerdict: m.detectiveResult?.verdict || null,
    vigilanteTargetName: m.vigilanteTargetId
      ? m.playerStates[m.vigilanteTargetId]?.playerName || null
      : null,
    casualties,
    dayEliminated: null,
  });

  // Check if any victim is Hunter/Vigilante in 'on_death' mode
  const fallenHunter =
    m.settings.enableVigilante && m.settings.vigilanteMode === 'on_death'
      ? casualties.find((c) => {
          const ps = m.playerStates[c.playerId];
          return ps && ps.role === 'vigilante' && !ps.vigilanteShotUsed;
        })
      : undefined;

  if (fallenHunter) {
    m.pendingRevengeHunterId = fallenHunter.playerId;
  }

  const deadNames = casualties.map((c) => c.playerName);
  const headline =
    casualties.length === 0
      ? 'Miraculously, no one was eliminated last night!'
      : casualties.length === 1
        ? `${deadNames[0]} was eliminated during the night.`
        : `${deadNames.join(' & ')} were eliminated during the night.`;

  const detail =
    casualties.length === 0
      ? `Morning breaks peacefully over ${f.goodTeam.toLowerCase()}. Stay sharp and debate carefully.`
      : `${casualties
          .map((c) => `${c.playerName} was the ${getMafiaRolePresentation(c.role, m.settings.theme).name}`)
          .join(' · ')}.`;

  m.morningSummary = {
    headline,
    detail,
    casualties: casualties.map((c) => ({
      playerId: c.playerId,
      playerName: c.playerName,
      role: c.role,
    })),
    savedByDoctor,
  };

  adapter.phase = 'mafia_day_morning';
  setNarration(m, `Morning has arrived. Everyone, open your eyes. ${headline}`, 'morning');
  adapter.triggerCue(savedByDoctor && casualties.length === 0 ? 'mafia_save' : 'mafia_morning');

  if (!fallenHunter && resolveWinner(adapter)) {
    return;
  }

  // If Hunter in on_death mode died, allow up to 22s to fire revenge shot, else move to discussion after 7s
  if (fallenHunter) {
    scheduleNightTimer(adapter, 22000, () => {
      if (m.pendingRevengeHunterId) {
        m.pendingRevengeHunterId = null;
        if (!resolveWinner(adapter)) {
          startDayDiscussion(adapter);
        }
      }
    });
  } else {
    scheduleNightTimer(adapter, 6500, () => startDayDiscussion(adapter));
  }
  adapter.broadcast();
}

export function startDayDiscussion(adapter: MafiaSessionAdapter) {
  const m = adapter.mafiaWerewolf;
  if (!m) return;
  clearMafiaTimers(m);
  m.pendingRevengeHunterId = null;

  if (resolveWinner(adapter)) return;

  m.skipVotePlayerIds = new Set<string>();
  adapter.phase = 'mafia_day_discussion';
  setNarration(
    m,
    `Discussion begins! You have ${Math.round(m.settings.discussionTimerSec / 60)} ${
      Math.round(m.settings.discussionTimerSec / 60) === 1 ? 'minute' : 'minutes'
    } to debate suspects, or vote early to skip to the ballot.`,
    'tension'
  );

  scheduleNightTimer(adapter, m.settings.discussionTimerSec * 1000, () =>
    startDayVoting(adapter, 'primary')
  );
  adapter.broadcast();
}

export function startDayVoting(
  adapter: MafiaSessionAdapter,
  stage: 'primary' | 'runoff',
  runoffIds: string[] = []
) {
  const m = adapter.mafiaWerewolf;
  if (!m) return;
  clearMafiaTimers(m);

  m.votingStage = stage;
  m.runoffCandidateIds = runoffIds;
  m.dayVotes = {};
  m.voteBreakdown = null;
  m.voteOutcomeSummary = null;
  adapter.phase = 'mafia_day_voting';

  const durationSec = stage === 'runoff' ? 30 : m.settings.votingTimerSec;
  if (stage === 'runoff') {
    const tiedNames = runoffIds
      .map((id) => m.playerStates[id]?.playerName)
      .filter(Boolean)
      .join(' vs ');
    setNarration(
      m,
      `The vote is tied! We enter a 30-second runoff vote between ${tiedNames}. Cast your final ballot now.`,
      'tension'
    );
  } else {
    setNarration(
      m,
      `Time is up for debate. Living players, cast your elimination vote on your phone now.`,
      'tension'
    );
  }

  adapter.triggerCue('chime_think');
  scheduleNightTimer(adapter, durationSec * 1000, () => resolveDayVoting(adapter));
  adapter.broadcast();
}

function resolveDayVoting(adapter: MafiaSessionAdapter) {
  const m = adapter.mafiaWerewolf;
  if (!m || adapter.phase !== 'mafia_day_voting') return;
  clearMafiaTimers(m);

  const living = getLivingStates(m);
  const tally = new Map<string, number>();
  const breakdown: MafiaVoteBreakdownEntry[] = [];

  for (const voter of living) {
    const rawTarget = m.dayVotes[voter.playerId] || 'abstain';
    if (rawTarget === 'abstain' || !m.playerStates[rawTarget]?.alive) {
      breakdown.push({
        voterId: voter.playerId,
        voterName: voter.playerName,
        targetId: null,
        targetName: 'Abstain',
      });
    } else {
      tally.set(rawTarget, (tally.get(rawTarget) || 0) + 1);
      breakdown.push({
        voterId: voter.playerId,
        voterName: voter.playerName,
        targetId: rawTarget,
        targetName: m.playerStates[rawTarget].playerName,
      });
    }
  }

  m.voteBreakdown = breakdown;

  let maxVotes = 0;
  let topIds: string[] = [];
  for (const [tid, count] of tally.entries()) {
    if (count > maxVotes) {
      maxVotes = count;
      topIds = [tid];
    } else if (count === maxVotes) {
      topIds.push(tid);
    }
  }

  const tiedNames = topIds
    .map((id) => m.playerStates[id]?.playerName || '')
    .filter(Boolean);

  // Tie case
  if (maxVotes === 0 || topIds.length > 1) {
    if (topIds.length > 1 && m.votingStage === 'primary' && m.settings.tieRule === 'runoff') {
      startDayVoting(adapter, 'runoff', topIds);
      return;
    }

    m.voteOutcomeSummary = {
      eliminatedPlayerId: null,
      eliminatedPlayerName: null,
      eliminatedRole: null,
      isTie: topIds.length > 1,
      tiedNames,
      message:
        maxVotes === 0
          ? 'No votes were cast. Nobody is eliminated today.'
          : `The vote ended in a tie (${tiedNames.join(' & ')}). No one is eliminated today.`,
    };
    adapter.phase = 'mafia_vote_reveal';
    setNarration(m, m.voteOutcomeSummary.message, 'tension');
    adapter.triggerCue('reveal');
    scheduleNightTimer(adapter, 10000, () => {
      if (!resolveWinner(adapter)) {
        startNightPhase(adapter);
      }
    });
    adapter.broadcast();
    return;
  }

  // Eliminate single top vote-getter
  const target = m.playerStates[topIds[0]];
  target.alive = false;
  target.eliminatedRound = m.roundNumber;
  target.eliminatedReason = 'vote';

  const latestLog = m.nightLog[m.nightLog.length - 1];
  if (latestLog && latestLog.round === m.roundNumber) {
    latestLog.dayEliminated = {
      playerId: target.playerId,
      playerName: target.playerName,
      role: target.role,
    };
  }

  const pres = getMafiaRolePresentation(target.role, m.settings.theme);

  // Check Jester / Tanner win immediately!
  if (target.role === 'jester') {
    m.voteOutcomeSummary = {
      eliminatedPlayerId: target.playerId,
      eliminatedPlayerName: target.playerName,
      eliminatedRole: target.role,
      isTie: false,
      tiedNames: [],
      message: `${target.playerName} was voted out — and was the ${pres.name}!`,
    };
    resolveWinner(adapter, target.playerName);
    return;
  }

  // Check Hunter/Vigilante 'on_death' revenge shot
  const hunterTrigger =
    m.settings.enableVigilante &&
    m.settings.vigilanteMode === 'on_death' &&
    target.role === 'vigilante' &&
    !target.vigilanteShotUsed;

  if (hunterTrigger) {
    m.pendingRevengeHunterId = target.playerId;
  }

  m.voteOutcomeSummary = {
    eliminatedPlayerId: target.playerId,
    eliminatedPlayerName: target.playerName,
    eliminatedRole: target.role,
    isTie: false,
    tiedNames: [],
    message: `${target.playerName} was eliminated with ${maxVotes} ${
      maxVotes === 1 ? 'vote' : 'votes'
    }. Their secret role was ${pres.name}!`,
  };

  adapter.phase = 'mafia_vote_reveal';
  setNarration(m, m.voteOutcomeSummary.message, 'tension');
  adapter.triggerCue('crowd_gasp');

  if (!hunterTrigger && resolveWinner(adapter)) {
    return;
  }

  if (hunterTrigger) {
    scheduleNightTimer(adapter, 22000, () => {
      m.pendingRevengeHunterId = null;
      if (!resolveWinner(adapter)) {
        startNightPhase(adapter);
      }
    });
  } else {
    scheduleNightTimer(adapter, 10000, () => {
      if (!resolveWinner(adapter)) {
        startNightPhase(adapter);
      }
    });
  }
  adapter.broadcast();
}

export function handleMafiaHostAction(
  adapter: MafiaSessionAdapter,
  type: string,
  msg: Record<string, unknown>
): boolean {
  const m = adapter.mafiaWerewolf;
  if (!m) return false;

  switch (type) {
    case 'host:mafia_update_settings': {
      if (adapter.phase !== 'lobby') return true;
      const patch = (msg.settings || {}) as Partial<MafiaSettings>;
      m.settings = sanitizeMafiaSettings({ ...m.settings, ...patch });
      adapter.broadcast();
      return true;
    }

    case 'host:mafia_start_night': {
      if (adapter.phase === 'mafia_role_reveal' || adapter.phase === 'mafia_vote_reveal') {
        if (!resolveWinner(adapter)) {
          startNightPhase(adapter);
        }
      }
      return true;
    }

    case 'host:mafia_advance_night_stage': {
      if (adapter.phase !== 'mafia_night') return true;
      if (m.nightStage === 'sleep') advanceToMafiaTurn(adapter);
      else if (m.nightStage === 'mafia_turn') finalizeMafiaTurn(adapter);
      else if (m.nightStage === 'doctor_turn') finalizeDoctorTurn(adapter);
      else if (m.nightStage === 'detective_turn') finalizeDetectiveTurn(adapter);
      else if (m.nightStage === 'vigilante_turn') finalizeVigilanteTurn(adapter);
      else resolveNightPhase(adapter);
      return true;
    }

    case 'host:mafia_start_discussion': {
      if (adapter.phase === 'mafia_day_morning') {
        startDayDiscussion(adapter);
      }
      return true;
    }

    case 'host:mafia_start_voting': {
      if (adapter.phase === 'mafia_day_discussion') {
        startDayVoting(adapter, 'primary');
      }
      return true;
    }

    case 'host:mafia_close_voting': {
      if (adapter.phase === 'mafia_day_voting') {
        resolveDayVoting(adapter);
      }
      return true;
    }

    case 'host:mafia_play_again': {
      clearMafiaTimers(m);
      const preservedSettings = { ...m.settings };
      adapter.mafiaWerewolf = createMafiaRuntime({ settings: preservedSettings });
      for (const p of adapter.players) {
        p.score = 0;
        ensureMafiaPlayerInit(adapter, p);
      }
      adapter.phase = 'lobby';
      adapter.triggerCue('reveal');
      adapter.broadcast();
      return true;
    }

    default:
      return false;
  }
}

export function handleMafiaPlayerAction(
  adapter: MafiaSessionAdapter,
  playerId: string,
  type: string,
  msg: Record<string, unknown>
): boolean {
  const m = adapter.mafiaWerewolf;
  if (!m) return false;
  const ps = m.playerStates[playerId];
  if (!ps) return false;

  switch (type) {
    case 'player:mafia_ready': {
      if (adapter.phase !== 'mafia_role_reveal') return true;
      ps.roleReady = true;
      const allConnectedReady = adapter.players
        .filter((lp) => lp.connected)
        .every((lp) => m.playerStates[lp.id]?.roleReady);
      adapter.broadcast();
      if (allConnectedReady && adapter.players.length >= 3) {
        // Auto-begin Night 1 smoothly once everyone has seen their role
        scheduleNightTimer(adapter, 1200, () => {
          if (adapter.phase === 'mafia_role_reveal') {
            startNightPhase(adapter);
          }
        });
      }
      return true;
    }

    case 'player:mafia_night_action': {
      // Allow Hunter/Vigilante revenge shot even right after elimination
      if (
        (adapter.phase === 'mafia_day_morning' || adapter.phase === 'mafia_vote_reveal') &&
        m.pendingRevengeHunterId === playerId &&
        msg.actionType === 'hunter_revenge'
      ) {
        const targetId = String(msg.targetPlayerId || '');
        const target = m.playerStates[targetId];
        if (!target || !target.alive || target.playerId === playerId) return true;
        ps.vigilanteShotUsed = true;
        m.pendingRevengeHunterId = null;
        target.alive = false;
        target.eliminatedRound = m.roundNumber;
        target.eliminatedReason = 'hunter_revenge';

        const f = getMafiaFactionNames(m.settings.theme);
        const tPres = getMafiaRolePresentation(target.role, m.settings.theme);
        setNarration(
          m,
          `${ps.playerName} (${f.vigilanteName}) fired a final shot and eliminated ${target.playerName} (${tPres.name})!`,
          'tension'
        );
        adapter.triggerCue('crowd_gasp');
        if (!resolveWinner(adapter)) {
          scheduleNightTimer(adapter, 4500, () => {
            if (adapter.phase === 'mafia_day_morning') startDayDiscussion(adapter);
            else if (adapter.phase === 'mafia_vote_reveal') startNightPhase(adapter);
          });
          adapter.broadcast();
        }
        return true;
      }

      if (adapter.phase !== 'mafia_night' || !ps.alive) return true;
      const actionType = String(msg.actionType || '');
      const targetId = msg.targetPlayerId ? String(msg.targetPlayerId) : '';

      if (actionType === 'mafia_select' && ps.role === 'mafia' && m.nightStage === 'mafia_turn') {
        const target = m.playerStates[targetId];
        if (!target || !target.alive || target.alignment === 'mafia') return true;
        m.mafiaSelections[playerId] = targetId;
        m.mafiaConfirmedIds.delete(playerId);
        adapter.broadcast();
        return true;
      }

      if (actionType === 'mafia_confirm' && ps.role === 'mafia' && m.nightStage === 'mafia_turn') {
        const chosenId = targetId || m.mafiaSelections[playerId] || '';
        const target = m.playerStates[chosenId];
        if (!target || !target.alive || target.alignment === 'mafia') return true;
        m.mafiaSelections[playerId] = chosenId;
        m.mafiaConfirmedIds.add(playerId);

        const livingMafia = getLivingByRole(m, 'mafia');
        const allConfirmed = livingMafia.every((lm) => m.mafiaConfirmedIds.has(lm.playerId));
        const selectedTargets = new Set(
          livingMafia.map((lm) => m.mafiaSelections[lm.playerId]).filter(Boolean)
        );
        if (allConfirmed && selectedTargets.size === 1) {
          finalizeMafiaTurn(adapter);
        } else {
          adapter.broadcast();
        }
        return true;
      }

      if (actionType === 'doctor_protect' && ps.role === 'doctor' && m.nightStage === 'doctor_turn') {
        const target = m.playerStates[targetId];
        if (!target || !target.alive) return true;
        if (!m.settings.doctorCanSelfHeal && target.playerId === playerId) return true;
        if (m.settings.doctorNoConsecutiveRepeat && ps.lastDoctorTargetId === target.playerId) {
          return true;
        }
        m.doctorTargetId = target.playerId;
        m.doctorActed = true;
        finalizeDoctorTurn(adapter);
        return true;
      }

      if (
        actionType === 'detective_inspect' &&
        ps.role === 'detective' &&
        m.nightStage === 'detective_turn' &&
        !m.detectiveActed
      ) {
        const target = m.playerStates[targetId];
        if (!target || !target.alive || target.playerId === playerId) return true;
        const verdict: 'mafia' | 'town' = target.alignment === 'mafia' ? 'mafia' : 'town';
        m.detectiveTargetId = target.playerId;
        m.detectiveActed = true;
        m.detectiveResult = {
          targetPlayerId: target.playerId,
          targetName: target.playerName,
          verdict,
        };
        ps.detectiveHistory.push({
          round: m.roundNumber,
          targetId: target.playerId,
          targetName: target.playerName,
          verdict,
        });
        // Give Detective 4.5s to read the immediate phone verdict, or let them tap Done
        scheduleNightTimer(adapter, 4500, () => finalizeDetectiveTurn(adapter));
        adapter.broadcast();
        return true;
      }

      if (
        actionType === 'detective_done' &&
        ps.role === 'detective' &&
        m.nightStage === 'detective_turn'
      ) {
        finalizeDetectiveTurn(adapter);
        return true;
      }

      if (
        actionType === 'vigilante_shot' &&
        ps.role === 'vigilante' &&
        m.nightStage === 'vigilante_turn' &&
        !ps.vigilanteShotUsed
      ) {
        if (msg.holdFire) {
          m.vigilanteTargetId = null;
          m.vigilanteActed = true;
          finalizeVigilanteTurn(adapter);
          return true;
        }
        const target = m.playerStates[targetId];
        if (!target || !target.alive || target.playerId === playerId) return true;
        m.vigilanteTargetId = target.playerId;
        m.vigilanteActed = true;
        ps.vigilanteShotUsed = true;
        finalizeVigilanteTurn(adapter);
        return true;
      }

      return true;
    }

    case 'player:mafia_skip_to_vote': {
      if (adapter.phase !== 'mafia_day_discussion' || !ps.alive) return true;
      if (m.skipVotePlayerIds.has(playerId)) {
        m.skipVotePlayerIds.delete(playerId);
      } else {
        m.skipVotePlayerIds.add(playerId);
      }
      const livingCount = getLivingStates(m).length;
      const needed = Math.floor(livingCount / 2) + 1;
      if (m.skipVotePlayerIds.size >= needed) {
        startDayVoting(adapter, 'primary');
      } else {
        adapter.broadcast();
      }
      return true;
    }

    case 'player:mafia_cast_vote': {
      if (adapter.phase !== 'mafia_day_voting' || !ps.alive) return true;
      const rawTarget = String(msg.targetPlayerId || '');
      if (rawTarget === 'abstain') {
        if (m.votingStage === 'runoff') return true; // no abstain in runoff
        m.dayVotes[playerId] = 'abstain';
      } else {
        const target = m.playerStates[rawTarget];
        if (!target || !target.alive) return true;
        if (
          m.votingStage === 'runoff' &&
          m.runoffCandidateIds.length > 0 &&
          !m.runoffCandidateIds.includes(rawTarget)
        ) {
          return true;
        }
        m.dayVotes[playerId] = rawTarget;
      }

      const livingCount = getLivingStates(m).length;
      const votesCast = Object.keys(m.dayVotes).length;
      if (votesCast >= livingCount) {
        resolveDayVoting(adapter);
      } else {
        adapter.broadcast();
      }
      return true;
    }

    default:
      return false;
  }
}

export function buildMafiaPublicView(
  adapter: MafiaSessionAdapter,
  viewerPlayerId?: string,
  isHost = false
): MafiaLiveState | undefined {
  const m = adapter.mafiaWerewolf;
  if (!m) return undefined;

  const isGameOver = adapter.phase === 'game_over';
  const viewerState = viewerPlayerId ? m.playerStates[viewerPlayerId] : undefined;
  const isViewerMafia = Boolean(viewerState && viewerState.role === 'mafia');

  const publicPlayers: MafiaPublicPlayerEntry[] = adapter.players.map((lp) => {
    const ps = m.playerStates[lp.id];
    const showRole =
      Boolean(ps) &&
      (isGameOver ||
        !ps.alive ||
        (viewerPlayerId && viewerPlayerId === lp.id) ||
        (isViewerMafia && ps.role === 'mafia'));

    return {
      playerId: lp.id,
      playerName: lp.name,
      alive: ps ? ps.alive : true,
      connected: lp.connected,
      roleReady: ps ? ps.roleReady : false,
      revealedRole: showRole && ps ? ps.role : null,
      eliminatedRound: ps ? ps.eliminatedRound : null,
      eliminatedReason: ps ? ps.eliminatedReason : null,
    };
  });

  const living = Object.values(m.playerStates).filter((p) => p.alive);
  const livingCount = adapter.phase === 'lobby' ? adapter.players.length : living.length;
  const livingMafiaList = living.filter((p) => p.alignment === 'mafia');
  const readyCount = publicPlayers.filter((p) => p.roleReady).length;
  const skipMajorityNeeded = Math.floor(Math.max(1, livingCount) / 2) + 1;

  const myTeammates =
    isViewerMafia && viewerPlayerId
      ? Object.values(m.playerStates)
          .filter((p) => p.role === 'mafia' && p.playerId !== viewerPlayerId)
          .map((p) => ({ playerId: p.playerId, playerName: p.playerName, alive: p.alive }))
      : [];

  let myNightActionDone = false;
  if (viewerState && adapter.phase === 'mafia_night') {
    if (m.nightStage === 'mafia_turn' && viewerState.role === 'mafia') {
      myNightActionDone = m.mafiaConfirmedIds.has(viewerState.playerId);
    } else if (m.nightStage === 'doctor_turn' && viewerState.role === 'doctor') {
      myNightActionDone = m.doctorActed;
    } else if (m.nightStage === 'detective_turn' && viewerState.role === 'detective') {
      myNightActionDone = m.detectiveActed;
    } else if (m.nightStage === 'vigilante_turn' && viewerState.role === 'vigilante') {
      myNightActionDone = m.vigilanteActed || viewerState.vigilanteShotUsed;
    }
  }

  return {
    theme: m.settings.theme,
    settings: m.settings,
    roundNumber: m.roundNumber,
    nightStage: m.nightStage,
    pendingRevengeHunterId: m.pendingRevengeHunterId,
    pendingRevengeHunterName: m.pendingRevengeHunterId
      ? m.playerStates[m.pendingRevengeHunterId]?.playerName || null
      : null,
    timerEndsAt: m.timerEndsAt,
    timerDurationSec: m.timerDurationSec,
    players: publicPlayers,
    readyCount,
    totalPlayers: adapter.players.length,
    livingCount,
    livingMafiaCount: isGameOver || isHost ? livingMafiaList.length : null,
    recommendedMafiaCount: getRecommendedMafiaCount(adapter.players.length),
    activeMafiaCount: getEffectiveMafiaCount(adapter.players.length, m.settings.mafiaCount),
    narration: m.narration,
    skipVotesCount: m.skipVotePlayerIds.size,
    skipMajorityNeeded,
    votingStage: m.votingStage,
    runoffCandidateIds: m.runoffCandidateIds,
    votesCastCount: Object.keys(m.dayVotes).length,
    voteBreakdown:
      adapter.phase === 'mafia_vote_reveal' || isGameOver ? m.voteBreakdown : null,
    voteOutcomeSummary: m.voteOutcomeSummary,
    morningSummary: m.morningSummary,
    winnerFaction: m.winnerFaction,
    winnerHeadline: m.winnerHeadline,
    nightLog: isGameOver || isHost ? m.nightLog : null,
    hostSecretRoles: isHost
      ? Object.fromEntries(Object.values(m.playerStates).map((p) => [p.playerId, p.role]))
      : undefined,
    // Strictly per-player fields
    myRole: viewerState ? viewerState.role : null,
    myAlignment: viewerState ? viewerState.alignment : null,
    myAlive: viewerState ? viewerState.alive : true,
    myRoleReady: viewerState ? viewerState.roleReady : false,
    myTeammates,
    myNightActionDone,
    mafiaTeamSelections:
      isViewerMafia && m.nightStage === 'mafia_turn' ? m.mafiaSelections : null,
    mafiaTeamConfirmedIds:
      isViewerMafia && m.nightStage === 'mafia_turn'
        ? Array.from(m.mafiaConfirmedIds)
        : [],
    myLastDoctorTargetId:
      viewerState && viewerState.role === 'doctor' ? viewerState.lastDoctorTargetId : null,
    myDetectiveResult:
      viewerState && viewerState.role === 'detective' && m.nightStage === 'detective_turn'
        ? m.detectiveResult
        : null,
    myDetectiveHistory:
      viewerState && viewerState.role === 'detective'
        ? viewerState.detectiveHistory.map((h) => ({
            round: h.round,
            targetName: h.targetName,
            verdict: h.verdict,
          }))
        : [],
    myVigilanteShotUsed: viewerState ? viewerState.vigilanteShotUsed : false,
    mySkippedToVote: viewerPlayerId ? m.skipVotePlayerIds.has(viewerPlayerId) : false,
    myVoteTargetId:
      viewerPlayerId && m.dayVotes[viewerPlayerId]
        ? (m.dayVotes[viewerPlayerId] as string | 'abstain')
        : null,
  };
}
