import type { MafiaAlignment, MafiaRoleId, MafiaSettings, MafiaTheme } from '../types';

export const DEFAULT_MAFIA_SETTINGS: MafiaSettings = {
  theme: 'mafia',
  mafiaCount: null, // auto (~22%)
  enableDoctor: true,
  doctorCanSelfHeal: true,
  doctorNoConsecutiveRepeat: true,
  enableDetective: true,
  enableVigilante: false,
  vigilanteMode: 'night_shot',
  enableJester: false,
  discussionTimerSec: 180,
  nightActionTimeoutSec: 25,
  nightSleepSec: 7,
  nightTransitionSec: 4,
  morningRevealSec: 9,
  votingTimerSec: 45,
  runoffTimerSec: 30,
  voteRevealSec: 10,
  tieRule: 'runoff',
  voiceModeratorEnabled: true,
  voiceRate: 0.9,
};

export interface MafiaRolePresentation {
  roleId: MafiaRoleId;
  name: string;
  alignment: MafiaAlignment;
  teamLabel: string;
  objective: string;
  nightActionLabel: string;
  accentHex: string;
  badgeBgClass: string;
  badgeTextClass: string;
  borderClass: string;
}

export function getRecommendedMafiaCount(playerCount: number): number {
  if (playerCount <= 3) return 1;
  if (playerCount <= 6) return 1;
  if (playerCount <= 10) return 2;
  if (playerCount <= 14) return 3;
  if (playerCount <= 18) return 4;
  return Math.max(4, Math.round(playerCount * 0.22));
}

export function getEffectiveMafiaCount(playerCount: number, configuredCount: number | null): number {
  const recommended = getRecommendedMafiaCount(playerCount);
  if (configuredCount === null || !Number.isFinite(configuredCount)) {
    return recommended;
  }
  const maxAllowed = Math.max(1, Math.floor((Math.max(playerCount, 3) - 1) / 2));
  return Math.max(1, Math.min(maxAllowed, Math.round(configuredCount)));
}

export function getMafiaFactionNames(theme: MafiaTheme) {
  return theme === 'werewolf'
    ? {
        evilSingular: 'Werewolf',
        evilPlural: 'Werewolves',
        evilTeam: 'The Pack',
        goodTeam: 'The Village',
        doctorName: 'Bodyguard',
        detectiveName: 'Seer',
        vigilanteName: 'Hunter',
        jesterName: 'Tanner',
        villagerName: 'Villager',
      }
    : {
        evilSingular: 'Mafia',
        evilPlural: 'Mafia',
        evilTeam: 'The Syndicate',
        goodTeam: 'The Town',
        doctorName: 'Doctor',
        detectiveName: 'Detective',
        vigilanteName: 'Vigilante',
        jesterName: 'Jester',
        villagerName: 'Townsperson',
      };
}

export function getMafiaRolePresentation(
  roleId: MafiaRoleId,
  theme: MafiaTheme
): MafiaRolePresentation {
  const f = getMafiaFactionNames(theme);

  switch (roleId) {
    case 'mafia':
      return {
        roleId,
        name: f.evilSingular,
        alignment: 'mafia',
        teamLabel: f.evilTeam,
        objective: `Blend in during the day and secretly eliminate ${f.goodTeam.toLowerCase()} each night until you equal or outnumber them.`,
        nightActionLabel: 'Eliminate a player',
        accentHex: '#DC2626',
        badgeBgClass: 'bg-rose-950/70',
        badgeTextClass: 'text-rose-300',
        borderClass: 'border-rose-500/60',
      };
    case 'doctor':
      return {
        roleId,
        name: f.doctorName,
        alignment: 'town',
        teamLabel: f.goodTeam,
        objective: `Choose one player each night to shield from a ${f.evilSingular} attack while helping root out the hidden threat.`,
        nightActionLabel: 'Protect a player',
        accentHex: '#10B981',
        badgeBgClass: 'bg-emerald-950/70',
        badgeTextClass: 'text-emerald-300',
        borderClass: 'border-emerald-500/60',
      };
    case 'detective':
      return {
        roleId,
        name: f.detectiveName,
        alignment: 'town',
        teamLabel: f.goodTeam,
        objective: `Investigate one player each night to uncover whether they belong to ${f.evilPlural} or ${f.goodTeam}.`,
        nightActionLabel: 'Investigate alignment',
        accentHex: '#38BDF8',
        badgeBgClass: 'bg-sky-950/70',
        badgeTextClass: 'text-sky-300',
        borderClass: 'border-sky-500/60',
      };
    case 'vigilante':
      return {
        roleId,
        name: f.vigilanteName,
        alignment: 'town',
        teamLabel: f.goodTeam,
        objective: `Serve ${f.goodTeam} with one decisive elimination shot — use it carefully so you never strike an innocent ally.`,
        nightActionLabel: 'One-time shot',
        accentHex: '#F59E0B',
        badgeBgClass: 'bg-amber-950/70',
        badgeTextClass: 'text-amber-300',
        borderClass: 'border-amber-500/60',
      };
    case 'jester':
      return {
        roleId,
        name: f.jesterName,
        alignment: 'neutral',
        teamLabel: 'Neutral Solo',
        objective: `Trick ${f.goodTeam.toLowerCase()} into voting you out during a Day ballot — if they eliminate you by vote, you win alone!`,
        nightActionLabel: 'Bluff by day',
        accentHex: '#C084FC',
        badgeBgClass: 'bg-purple-950/70',
        badgeTextClass: 'text-purple-300',
        borderClass: 'border-purple-500/60',
      };
    case 'townsperson':
    default:
      return {
        roleId: 'townsperson',
        name: f.villagerName,
        alignment: 'town',
        teamLabel: f.goodTeam,
        objective: `Read alibis, spot contradictions during discussion, and vote out every hidden ${f.evilSingular}.`,
        nightActionLabel: 'Sleep safely & deduce by day',
        accentHex: '#94A3B8',
        badgeBgClass: 'bg-slate-900',
        badgeTextClass: 'text-slate-200',
        borderClass: 'border-slate-600/60',
      };
  }
}
