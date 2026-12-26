export type GameMode =
  | 'jeopardy'
  | 'family_feud'
  | 'millionaire'
  | 'the_floor'
  | 'bingo'
  | 'deal_or_no_deal'
  | 'smarter_5th_grader'
  | 'mafia_werewolf'
  | 'scattergories';

export type JeopardyQuestionType =
  | 'identification'
  | 'multiple_choice'
  | 'true_false'
  | 'fill_in_the_blank';

export interface JeopardyClue {
  id: string;
  value: number;
  questionType: JeopardyQuestionType;
  clue: string;
  answer: string;
  options?: string[];
  isDailyDouble?: boolean;
}

export interface JeopardyCategory {
  id: string;
  title: string;
  clues: JeopardyClue[];
}

export interface JeopardySettings {
  buzzerTimerSec: number;
  answerTimerSec: number;
  stealTimerSec: number;
  maxStealsPerQuestion: number; // 0 = disabled, 1..5, -1 = unlimited
  answersInQuestionFormat: boolean;
}

export interface FamilyFeudAnswer {
  id: string;
  text: string;
  points: number;
}

export interface FamilyFeudRound {
  id: string;
  prompt: string;
  multiplier: 1 | 2 | 3;
  answers: FamilyFeudAnswer[];
}

export interface FastMoneyPrompt {
  id: string;
  prompt: string;
  topAnswers: { text: string; points: number }[];
}

export interface FamilyFeudSettings {
  faceOffTimerSec: number;
  turnAnswerTimerSec: number;
  stealTimerSec: number;
  fastMoneyEnabled: boolean;
  fastMoneyTimer1Sec: number;
  fastMoneyTimer2Sec: number;
  fastMoneyTargetScore: number;
  fastMoneyBonusAmount: number;
  defaultTeamAName: string;
  defaultTeamBName: string;
}

export interface MillionaireQuestion {
  id: string;
  question: string;
  options: [string, string, string, string];
  correctIndex: 0 | 1 | 2 | 3;
  explanation?: string;
}

export interface MillionaireSettings {
  ladder: number[]; // 15 prize tiers in Philippine Peso
  safeHavenIndices: number[]; // 0-indexed checkpoints (default [4, 9] = Q5 & Q10)
  questionTimerSec: number; // 0 = untimed classic
  phoneFriendTimerSec: number;
  audiencePollTimerSec: number;
}

export type FloorCategoryType =
  | 'flags'
  | 'landmarks'
  | 'food'
  | 'fruits_veggies'
  | 'animals'
  | 'sea_creatures'
  | 'brands'
  | 'music'
  | 'science'
  | 'sports'
  | 'vehicles'
  | 'movies'
  | 'philippines'
  | 'objects'
  | 'mythology'
  | 'nature'
  | 'clothing'
  | 'dinosaurs'
  | 'ph_politics'
  | 'opm'
  | 'celebrities'
  | 'travel'
  | 'anime'
  | 'kpop_kdrama'
  | 'gaming'
  | 'ph_agriculture'
  | 'custom';

export type FloorPromptType = 'flag' | 'visual_card' | 'image' | 'clue';

export interface FloorItem {
  id: string;
  promptType: FloorPromptType;
  visualCode?: string; // e.g. ISO country code 'JP' for flags or icon keyword
  imageUrl?: string;
  prompt: string;
  hint?: string;
  answer: string;
}

export interface FloorCategory {
  id: string;
  title: string;
  categoryType: FloorCategoryType;
  items: FloorItem[];
}

export interface FloorSettings {
  startingClockSec: number; // default 45, changeable
  passPenaltySec: number; // default 3
  duelWinPrize: number; // default 5000 PHP
}

export type BingoVariant = 'standard' | 'speed_30' | 'lucky_90' | 'golden_jackpot';

export type BingoPattern =
  | 'any_line'
  | 'two_lines'
  | 'four_corners'
  | 'x_pattern'
  | 'plus_pattern'
  | 'outer_frame'
  | 'letter_t'
  | 'letter_l'
  | 'blackout';

export interface BingoRoundConfig {
  roundNumber: number;
  pattern: BingoPattern;
  prize: number;
}

export interface BingoSettings {
  variant: BingoVariant;
  rounds: BingoRoundConfig[];
  autoDrawSec: number; // 0 = manual spin by host
}

export type DealOrNoDealVariant = 'original' | 'syndicate' | 'briefcase_battle';

export interface DealOrNoDealSettings {
  variant: DealOrNoDealVariant;
  caseValues: number[]; // 26 Philippine Peso values
  roundQuotas: number[]; // Cases opened per round (default [6,5,4,3,2,1,1,1,1])
  voteTimerSec: number; // Default 15s for Syndicate Deal vote & Briefcase Battle offers
  tieBreaker: 'no_deal' | 'captain'; // Syndicate tie-breaker rule
  sideBetEnabled: boolean; // Syndicate optional side-bet twist
  sideBetMultiplier: number; // Bonus multiplier e.g. 1.5x if side-bet reaches Final 2
}

export interface Smarter5thCustomQuestion {
  id: string;
  grade: 1 | 2 | 3 | 4 | 5 | 6;
  subjectGroup: string;
  subCategory: string;
  question: string;
  options: [string, string, string, string];
  correctAnswer: string;
}

export type Smarter5thPack =
  | 'classroom'
  | 'agriculture'
  | 'philippines'
  | 'ph_politics'
  | 'opm_music'
  | 'anime_pop'
  | 'world_travel';

export interface Smarter5thSettings {
  pack?: Smarter5thPack; // default 'classroom'
  answerTimerSec: number; // default 20
  finalTimerSec: number; // default 25
}

export type MafiaTheme = 'mafia' | 'werewolf';

export type MafiaRoleId =
  | 'mafia'
  | 'doctor'
  | 'detective'
  | 'vigilante'
  | 'jester'
  | 'townsperson';

export type MafiaAlignment = 'mafia' | 'town' | 'neutral';

export type MafiaNightStage =
  | 'sleep'
  | 'mafia_turn'
  | 'doctor_turn'
  | 'detective_turn'
  | 'vigilante_turn'
  | 'resolution';

export interface MafiaSettings {
  theme: MafiaTheme;
  mafiaCount: number | null; // null = auto ~22% of players
  enableDoctor: boolean;
  doctorCanSelfHeal: boolean;
  doctorNoConsecutiveRepeat: boolean;
  enableDetective: boolean;
  enableVigilante: boolean;
  vigilanteMode: 'night_shot' | 'on_death';
  enableJester: boolean;
  discussionTimerSec: number; // 30..600 (default 180)
  nightActionTimeoutSec: number; // 10..90 (default 25)
  nightSleepSec: number; // 4..15 (default 7)
  nightTransitionSec: number; // 2..10 (default 4)
  morningRevealSec: number; // 5..20 (default 9)
  votingTimerSec: number; // 15..180 (default 45)
  runoffTimerSec: number; // 15..90 (default 30)
  voteRevealSec: number; // 5..20 (default 10)
  tieRule: 'runoff' | 'no_elimination';
  voiceModeratorEnabled: boolean;
  voiceRate: number; // 0.75..1.15 (default 0.90)
}

export type ScattergoriesLetterPool = 'standard_20' | 'full_26';

export type ScattergoriesCategoryPack =
  | 'classic_mix'
  | 'pop_culture'
  | 'all_ages_family'
  | 'philippines'
  | 'philippine_agriculture'
  | 'custom';

export interface ScattergoriesSettings {
  totalRounds: number; // 1..15 (default 3)
  categoriesPerRound: 10 | 12; // default 12
  questionTimerSec?: number; // 5..120 per-question timer (default 20)
  timerDurationSec: number; // legacy field kept synced with questionTimerSec
  letterPool: ScattergoriesLetterPool;
  categoryPack: ScattergoriesCategoryPack;
  customCategories: string[];
  alliterationBonus: boolean;
  soundEffectsEnabled: boolean;
}

export interface ScattergoriesAnswerEntry {
  playerId: string;
  playerName: string;
  rawText: string;
  normalized: string;
  status: 'blank' | 'valid' | 'duplicate' | 'invalid';
  reason: 'blank' | 'auto_duplicate' | 'manual_duplicate' | 'vote_invalid' | 'host_rejected' | 'host_approved' | 'vote_valid' | 'unique';
  linkedGroupId: string | null;
  basePoints: number;
  alliterationBonus: number;
  totalPoints: number;
  challengedByPlayerId: string | null;
  hostOverride: 'none' | 'approve' | 'reject';
}

export interface ScattergoriesCategoryReview {
  index: number;
  prompt: string;
  skippedEmpty: boolean;
  answers: ScattergoriesAnswerEntry[];
}

export interface ScattergoriesActiveChallenge {
  categoryIndex: number;
  targetPlayerId: string;
  targetPlayerName: string;
  answerText: string;
  challengerId: string; // 'host' or playerId
  challengerName: string;
  endsAt: number;
  durationSec: number;
  validVotes: number;
  invalidVotes: number;
  eligibleVoterCount: number;
  votedPlayerIds: string[];
  resolvedOutcome: 'valid' | 'invalid' | null;
}

export interface ScattergoriesRoundHistoryEntry {
  roundNumber: number;
  letter: string;
  categoriesCount: number;
  pointsByPlayer: Record<string, number>;
}

export interface ScattergoriesSuperlative {
  id: string;
  title: string;
  playerId: string;
  playerName: string;
  statLabel: string;
}

export interface ScattergoriesPlayerRosterEntry {
  playerId: string;
  playerName: string;
  score: number;
  roundScore: number;
  connected: boolean;
  isSpectator: boolean; // late joiners wait until next round
  lockedIn: boolean;
  currentQuestionSubmitted: boolean;
  answeredCount: number;
  lockedInAtMs: number | null;
}

export interface ScattergoriesLiveState {
  settings: ScattergoriesSettings;
  roundNumber: number;
  totalRounds: number;
  letter: string | null;
  usedLetters: string[];
  rollNonce: number;
  categories: string[];
  currentQuestionIndex: number;
  totalQuestions: number;
  questionTransitioning: boolean;
  timerEndsAt: number | null;
  timerDurationSec: number;
  timerPaused: boolean;
  timerPausedRemainingSec: number | null;
  players: ScattergoriesPlayerRosterEntry[];
  // Review state
  reviewCategoryIndex: number;
  reviewCategories: ScattergoriesCategoryReview[];
  activeChallenge: ScattergoriesActiveChallenge | null;
  roundHistory: ScattergoriesRoundHistoryEntry[];
  superlatives: ScattergoriesSuperlative[];
  // Per-player personalized state (strictly scoped server-side)
  myIsSpectator: boolean;
  myAnswers: string[];
  myLockedIn: boolean;
  myCurrentSubmitted: boolean;
  myChallengeVote: 'valid' | 'invalid' | null;
}

export interface GameTemplate {
  id: string;
  title: string;
  description: string;
  mode: GameMode;
  createdAt: string;
  updatedAt: string;
  isBuiltIn?: boolean;
  hasLockPin?: boolean;
  jeopardy?: {
    categories: JeopardyCategory[];
    settings: JeopardySettings;
  };
  familyFeud?: {
    rounds: FamilyFeudRound[];
    fastMoneyPrompts: FastMoneyPrompt[];
    settings: FamilyFeudSettings;
  };
  millionaire?: {
    questions: MillionaireQuestion[];
    settings: MillionaireSettings;
  };
  theFloor?: {
    categories: FloorCategory[];
    settings: FloorSettings;
  };
  bingo?: {
    settings: BingoSettings;
  };
  dealOrNoDeal?: {
    settings: DealOrNoDealSettings;
  };
  smarter5th?: {
    settings: Smarter5thSettings;
    customQuestions?: Smarter5thCustomQuestion[];
  };
  mafiaWerewolf?: {
    settings: MafiaSettings;
  };
  scattergories?: {
    settings: ScattergoriesSettings;
  };
}

export interface LivePlayer {
  id: string;
  name: string;
  team: 'A' | 'B' | null;
  score: number;
  connected: boolean;
  joinedAt: number;
}

export type SessionPhase =
  | 'lobby'
  | 'jeopardy_board'
  | 'jeopardy_daily_double'
  | 'jeopardy_clue'
  | 'feud_faceoff'
  | 'feud_play_or_pass'
  | 'feud_play'
  | 'feud_steal'
  | 'feud_round_end'
  | 'feud_fast_money'
  | 'millionaire_hot_seat'
  | 'floor_grid'
  | 'floor_duel'
  | 'bingo_playing'
  | 'bingo_round_end'
  | 'dond_setup'
  | 'dond_picking'
  | 'dond_opening'
  | 'dond_offer'
  | 'dond_final_choice'
  | 'dond_final_reveal'
  | 'smarter_grade_intro'
  | 'smarter_category_vote'
  | 'smarter_question'
  | 'smarter_reveal'
  | 'smarter_grade_survivors'
  | 'smarter_final_intro'
  | 'smarter_final_question'
  | 'smarter_final_reveal'
  | 'mafia_role_reveal'
  | 'mafia_night'
  | 'mafia_day_morning'
  | 'mafia_day_discussion'
  | 'mafia_day_voting'
  | 'mafia_vote_reveal'
  | 'scatter_roll'
  | 'scatter_answering'
  | 'scatter_review'
  | 'scatter_round_leaderboard'
  | 'game_over';

export type SoundEffectName =
  | 'tick'
  | 'buzzer'
  | 'correct'
  | 'wrong'
  | 'strike'
  | 'reveal'
  | 'daily_double'
  | 'final_answer'
  | 'applause'
  | 'sad_trombone'
  | 'ball_spin'
  | 'dond_phone_ring'
  | 'dond_suspense'
  | 'dond_case_good'
  | 'dond_case_bad'
  | 'drumroll'
  | 'chime_think'
  | 'crowd_gasp'
  | 'school_bell'
  | 'cash_register'
  | 'mafia_night'
  | 'mafia_morning'
  | 'mafia_save'
  | 'dice_roll'
  | 'paper_scratch'
  | 'stamp_duplicate'
  | 'round_buzzer'
  | 'victory';

export interface ActiveJeopardyClueView {
  categoryId: string;
  categoryTitle: string;
  clueId: string;
  value: number;
  questionType: JeopardyQuestionType;
  clue: string;
  options?: string[];
  isDailyDouble: boolean;
  answer: string | null; // null for projector/players until revealed
  answerRevealed: boolean;
}

export interface JeopardyLiveState {
  categories: {
    id: string;
    title: string;
    clues: {
      id: string;
      value: number;
      revealed: boolean;
      questionType: JeopardyQuestionType;
    }[];
  }[];
  settings: JeopardySettings;
  activeClue: ActiveJeopardyClueView | null;
  buzzerOpen: boolean;
  activeRespondentId: string | null;
  attemptedPlayerIds: string[];
  stealWindowOpen: boolean;
  stealsRemaining: number;
  wagerAmount: number;
  timerEndsAt: number | null;
  timerDurationSec: number;
  lastOutcome: {
    correct: boolean;
    playerName: string;
    delta: number;
    timestamp: number;
  } | null;
}

export interface FeudTileView {
  id: string;
  index: number;
  revealed: boolean;
  text: string | null; // null for projector/players when hidden
  points: number | null; // null for projector/players when hidden
}

export interface FastMoneyEntry {
  promptId: string;
  prompt: string;
  answer1: string;
  points1: number;
  revealed1: boolean;
  answer2: string;
  points2: number;
  revealed2: boolean;
}

export interface FamilyFeudLiveState {
  currentRoundIndex: number;
  totalRounds: number;
  roundPrompt: string;
  multiplier: 1 | 2 | 3;
  tiles: FeudTileView[];
  potScore: number;
  strikes: number;
  strikeFlashNonce: number;
  controllingTeam: 'A' | 'B' | null;
  faceOffBuzzerOpen: boolean;
  faceOffWinnerId: string | null;
  faceOffWinnerTeam: 'A' | 'B' | null;
  faceOffParticipants: { A: string | null; B: string | null };
  faceOffStage: 'waiting_buzz' | 'second_chance' | 'resolved';
  faceOffAttempts: {
    team: 'A' | 'B';
    playerId: string;
    playerName: string;
    tileIndex: number | null;
    points: number;
  }[];
  faceOffActiveTeam: 'A' | 'B' | null;
  stealAttempted: boolean;
  roundWinnerTeam: 'A' | 'B' | null;
  timerEndsAt: number | null;
  timerDurationSec: number;
  settings: FamilyFeudSettings;
  fastMoney?: {
    phase: 'voting' | 'p1_playing' | 'p2_playing' | 'host_reveal' | 'complete';
    qualifyingTeam: 'A' | 'B';
    candidateVotes: Record<string, string>;
    player1Id: string | null;
    player2Id: string | null;
    activePlayerSlot: 1 | 2;
    player1Name: string;
    player2Name: string;
    hidePlayer1FromProjector: boolean;
    timerRunning: boolean;
    timerEndsAt: number | null;
    timerDurationSec: number;
    activePromptIndex: number;
    passedPromptIndices: number[];
    completedPromptIndices: number[];
    revealCursor: number;
    entries: FastMoneyEntry[];
    totalScore: number;
    bonusAwarded: boolean;
    topAnswersByPrompt?: { text: string; points: number }[][]; // Host only
  };
}

export interface MillionaireLiveState {
  currentQuestionIndex: number;
  totalQuestions: number;
  ladder: number[];
  safeHavenIndices: number[];
  hotSeatPlayerId: string | null;
  fastestFingerOpen: boolean;
  fastestFingerWinnerId: string | null;
  activeQuestion: {
    id: string;
    question: string;
    options: [string, string, string, string];
    eliminatedIndices: number[];
    correctIndex: number | null; // null for projector/players until resultRevealed
    explanation: string | null;
  } | null;
  lockedOptionIndex: number | null;
  resultRevealed: boolean;
  outcome: 'none' | 'correct' | 'wrong' | 'walked_away' | 'millionaire';
  currentWinnings: number;
  guaranteedWinnings: number;
  lifelines: {
    fiftyFiftyUsed: boolean;
    phoneFriendUsed: boolean;
    askAudienceUsed: boolean;
  };
  audiencePoll: {
    open: boolean;
    votes: [number, number, number, number];
    votedPlayerIds: string[];
    endsAt: number | null;
  } | null;
  phoneFriendEndsAt: number | null;
  questionTimerEndsAt: number | null;
  settings: MillionaireSettings;
  completedRuns: {
    playerId: string;
    playerName: string;
    winnings: number;
    reachedQuestion: number;
    outcome: 'walked_away' | 'wrong' | 'millionaire';
  }[];
}

export interface TheFloorLiveState {
  categories: {
    id: string;
    title: string;
    categoryType: FloorCategoryType;
    itemCount: number;
    ownerPlayerId: string | null;
    ownerName: string | null;
    conquered: boolean;
  }[];
  settings: FloorSettings;
  activeDuel: {
    categoryId: string;
    categoryTitle: string;
    categoryType: FloorCategoryType;
    playerAId: string;
    playerAName: string;
    playerBId: string;
    playerBName: string;
    activeTurn: 'A' | 'B';
    clockAMs: number;
    clockBMs: number;
    startingClockSec: number;
    paused: boolean;
    currentItem: {
      id: string;
      promptType: FloorPromptType;
      visualCode?: string;
      imageUrl?: string;
      prompt: string;
      hint?: string;
      answer: string | null; // null for projector/players until resolved
    } | null;
    lastResolved: {
      text: string;
      action: 'correct' | 'pass';
      timestamp: number;
    } | null;
    lastPenaltyNonce: number;
    lastPenaltyTurn: 'A' | 'B' | null;
    solvedA: number;
    solvedB: number;
    passesA: number;
    passesB: number;
    winnerSide: 'A' | 'B' | null;
    winnerName: string | null;
    loserName: string | null;
  } | null;
  challengerBuzzOpen: boolean;
  challengerBuzzWinner?: { id: string; name: string } | null;
  completedDuels: {
    categoryTitle: string;
    winnerName: string;
    loserName: string;
    prize: number;
    timeRemainingSec: number;
  }[];
}

export interface BingoPlayerCardState {
  playerId: string;
  playerName: string;
  code: string;
  gridSize: 3 | 5;
  headers: string[];
  cells: (number | null)[];
  markedIndices: number[];
  remainingToBingo: number;
  matchedCount: number;
  falseClaimsCount: number;
}

export interface BingoWinnerInfo {
  roundNumber: number;
  playerId: string;
  playerName: string;
  prizeAwarded: number;
  goldenBonusApplied: boolean;
  pattern: BingoPattern;
  cardCode: string;
  gridSize: 3 | 5;
  headers: string[];
  cells: (number | null)[];
  markedIndices: number[];
  winningIndices: number[];
  timestamp: number;
}

export interface BingoClosenessRank {
  rank: number;
  playerId: string;
  playerName: string;
  remainingToBingo: number;
  matchedCount: number;
  score: number;
  cardCode: string;
  isWinner: boolean;
}

export interface BingoLiveState {
  variant: BingoVariant;
  settings: BingoSettings;
  currentRoundIndex: number;
  totalRounds: number;
  currentPattern: BingoPattern;
  currentPrize: number;
  maxNumber: 30 | 75 | 90;
  gridSize: 3 | 5;
  headers: string[];
  drawnNumbers: number[];
  latestBall: {
    number: number;
    label: string;
    spinNonce: number;
    isGolden: boolean;
  } | null;
  goldenNumbers: number[];
  autoDrawActive: boolean;
  autoDrawSec: number;
  cardsLocked: boolean;
  playerCards: Record<string, BingoPlayerCardState>;
  lastWinner: BingoWinnerInfo | null;
  falseBingoAlert: {
    nonce: number;
    playerId: string;
    playerName: string;
    lostNumber: number | null;
    replacedWithNumber: number | null;
  } | null;
  closenessRankings: BingoClosenessRank[];
  roundWinners: BingoWinnerInfo[];
}

export interface DealOrNoDealCaseView {
  caseNumber: number; // 1..26
  opened: boolean;
  value: number | null; // null until opened
  isPersonalOrLucky: boolean;
  revealedOwnerName: string | null; // revealed in Briefcase Battle when player deals or finishes
}

export interface DealOrNoDealBoardTier {
  amount: number;
  remaining: boolean;
}

export interface DealOrNoDealBattleRosterEntry {
  playerId: string;
  playerName: string;
  hasClaimedCase: boolean;
  status: 'picking' | 'active' | 'dealt' | 'opened';
  dealChoice: 'deal' | 'no_deal' | null;
  revealedCaseNumber: number | null;
  revealedValue: number | null;
  finalPayout: number;
}

export interface DealOrNoDealLiveState {
  variant: DealOrNoDealVariant;
  settings: DealOrNoDealSettings;
  cases: DealOrNoDealCaseView[];
  ladder: DealOrNoDealBoardTier[];
  currentRoundIndex: number;
  casesRemainingInRound: number;
  // Original & Syndicate
  personalCaseNumber: number | null; // Original player case or Syndicate Lucky Case
  activePlayerId: string | null; // Original main player OR Syndicate rotating picker
  activePlayerName: string | null;
  teamCaptainPlayerId: string | null;
  teamCaptainPlayerName: string | null;
  // Opening suspense state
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
  // Banker Offer state
  bankerOffer: number | null;
  offerFlashNonce: number;
  bankerPhoneRinging: boolean;
  offerHistory: { round: number; offer: number }[];
  // Syndicate Setup & Voting
  luckyCaseVotes: Record<string, number>;
  voteEndsAt: number | null;
  dealVotesCount: number;
  noDealVotesCount: number;
  totalEligibleVoters: number;
  votesRevealed: boolean;
  revealedDealVotes: Record<string, 'deal' | 'no_deal'> | null;
  awaitingCaptainTieBreak: boolean;
  myVote: 'deal' | 'no_deal' | null;
  mySideBetCase: number | null;
  sideBetWinners: {
    playerId: string;
    playerName: string;
    caseNumber: number;
    bonusApplied: boolean;
    payout: number;
  }[];
  // Briefcase Battle
  myClaimedCase: number | null;
  myPrivateOffer: number | null;
  myBattleStatus: 'picking' | 'active' | 'dealt' | 'opened' | null;
  myBattleDecision: 'deal' | 'no_deal' | null;
  battleRoster: DealOrNoDealBattleRosterEntry[];
  // Final outcome banner
  outcomeSummary: {
    headline: string;
    subtext: string;
    totalPot: number;
    personalCaseValue: number | null;
  } | null;
}

export interface Smarter5thVoteOptionView {
  tileId: string;
  grade: 1 | 2 | 3 | 4 | 5 | 6;
  points: number;
  subjectGroup: string;
  subCategory: string;
  voteCount: number;
  voterNames: string[];
}

export interface Smarter5thPlayerRosterEntry {
  playerId: string;
  playerName: string;
  score: number;
  eliminated: boolean;
  cheatUsed: boolean;
  hasAnsweredCurrent: boolean;
  hasVotedCurrent: boolean;
  lastOutcome: 'pending' | 'correct' | 'wrong' | 'timeout' | 'spectating' | null;
  lastPointsDelta: number;
}

export interface Smarter5thLiveState {
  pack: Smarter5thPack;
  settings: Smarter5thSettings;
  currentGrade: 1 | 2 | 3 | 4 | 5 | 6;
  questionNumberInGrade: 1 | 2;
  totalQuestionsInGrade: 1 | 2;
  questionsCompleted: number;
  totalBoardQuestions: number; // 10 grade questions + 1 final = 11 (10 main)
  voteOptions: Smarter5thVoteOptionView[];
  totalVotesCast: number;
  winningVoteTileId: string | null;
  activeQuestion: {
    tileId: string | null;
    grade: 1 | 2 | 3 | 4 | 5 | 6;
    points: number;
    subjectGroup: string;
    subCategory: string;
    question: string;
    options: [string, string, string, string];
    isFinalRound: boolean;
    answersLocked: boolean;
    correctIndex: number | null; // null until reveal for projector/players
    correctAnswer: string | null; // null until reveal for projector/players
    hostCorrectIndex: number | null; // visible ONLY on Host View
    hostCorrectAnswer: string | null; // visible ONLY on Host View
  } | null;
  timerEndsAt: number | null;
  timerDurationSec: number;
  answeredCount: number;
  activeSurvivorCount: number;
  roster: Smarter5thPlayerRosterEntry[];
  lastRoundSummary: {
    correctCount: number;
    eliminatedNames: string[];
    allEliminated: boolean;
  } | null;
  gradeSummary: {
    grade: 1 | 2 | 3 | 4 | 5 | 6;
    survivorNames: string[];
    eliminatedInGradeNames: string[];
  } | null;
  // Per-player personalized fields (null/false on host/projector views)
  myEliminated: boolean;
  myCheatUsed: boolean;
  myCheatSuggestion: {
    optionIndex: number;
    optionText: string;
    classmateName: string;
  } | null;
  mySelectedOption: number | null;
  myVotedTileId: string | null;
}

export interface MafiaPublicPlayerEntry {
  playerId: string;
  playerName: string;
  alive: boolean;
  connected: boolean;
  roleReady: boolean;
  revealedRole: MafiaRoleId | null; // null while alive unless game_over or Host peek
  eliminatedRound: number | null;
  eliminatedReason: 'night' | 'vote' | 'vigilante' | 'hunter_revenge' | null;
}

export interface MafiaNightLogEntry {
  round: number;
  mafiaTargetName: string | null;
  doctorSavedName: string | null;
  wasSaved: boolean;
  detectiveTargetName: string | null;
  detectiveVerdict: 'mafia' | 'town' | null;
  vigilanteTargetName: string | null;
  casualties: { playerId: string; playerName: string; role: MafiaRoleId; cause: string }[];
  dayEliminated: { playerId: string; playerName: string; role: MafiaRoleId } | null;
}

export interface MafiaVoteBreakdownEntry {
  voterId: string;
  voterName: string;
  targetId: string | null; // null = Abstain / Skip
  targetName: string;
}

export interface MafiaLiveState {
  theme: MafiaTheme;
  settings: MafiaSettings;
  roundNumber: number;
  nightStage: MafiaNightStage | null;
  pendingRevengeHunterId: string | null;
  pendingRevengeHunterName: string | null;
  timerEndsAt: number | null;
  timerDurationSec: number;
  timerPaused?: boolean;
  timerPausedRemainingSec?: number | null;
  players: MafiaPublicPlayerEntry[];
  readyCount: number;
  totalPlayers: number;
  livingCount: number;
  livingMafiaCount: number | null; // null until game_over (host sees count)
  recommendedMafiaCount: number;
  activeMafiaCount: number;
  narration: {
    nonce: number;
    text: string;
    tone: 'night' | 'morning' | 'tension' | 'victory';
    timestamp: number;
    cueDelayMs?: number;
  } | null;
  // Discussion & Voting public counters
  skipVotesCount: number;
  skipMajorityNeeded: number;
  votingStage: 'primary' | 'runoff' | null;
  runoffCandidateIds: string[];
  votesCastCount: number;
  voteBreakdown: MafiaVoteBreakdownEntry[] | null; // null until voting closes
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
  nightLog: MafiaNightLogEntry[] | null; // null until game_over (or Host peek)
  hostSecretRoles?: Record<string, MafiaRoleId>; // strictly Host-only when requested
  // Per-player private fields (strictly scoped server-side)
  myRole: MafiaRoleId | null;
  myAlignment: MafiaAlignment | null;
  myAlive: boolean;
  myRoleReady: boolean;
  myTeammates: { playerId: string; playerName: string; alive: boolean }[];
  myNightActionDone: boolean;
  mafiaTeamSelections: Record<string, string | null> | null; // Mafia only during mafia_turn
  mafiaTeamConfirmedIds: string[];
  myLastDoctorTargetId: string | null;
  myDetectiveResult: {
    targetPlayerId: string;
    targetName: string;
    verdict: 'mafia' | 'town';
  } | null;
  myDetectiveHistory: {
    round: number;
    targetName: string;
    verdict: 'mafia' | 'town';
  }[];
  myVigilanteShotUsed: boolean;
  mySkippedToVote: boolean;
  myVoteTargetId: string | 'abstain' | null;
}

export interface LiveSessionState {
  pin: string;
  gameId: string;
  gameTitle: string;
  mode: GameMode;
  phase: SessionPhase;
  players: LivePlayer[];
  teamNames: { A: string; B: string };
  teamScores: { A: number; B: number };
  jeopardy?: JeopardyLiveState;
  familyFeud?: FamilyFeudLiveState;
  millionaire?: MillionaireLiveState;
  theFloor?: TheFloorLiveState;
  bingo?: BingoLiveState;
  dealOrNoDeal?: DealOrNoDealLiveState;
  smarter5th?: Smarter5thLiveState;
  mafiaWerewolf?: MafiaLiveState;
  scattergories?: ScattergoriesLiveState;
  howToPlaySync: {
    open: boolean;
    playing: boolean;
    slideIndex: number;
  };
  soundCue?: {
    nonce: number;
    effect: SoundEffectName;
  };
  confettiNonce: number;
  sessionClosed: boolean;
  createdAt: number;
}

export interface MatchHistoryRecord {
  id: string;
  pin: string;
  gameTitle: string;
  mode: GameMode;
  completedAt: string;
  winnerName: string;
  winnerScore: number;
  standings: {
    rank: number;
    name: string;
    team?: string;
    score: number;
  }[];
}
