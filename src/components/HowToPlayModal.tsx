import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  Award,
  Bell,
  Briefcase,
  CircleDot,
  Crown,
  Dices,
  GraduationCap,
  HelpCircle,
  Moon,
  Pause,
  Play,
  RotateCcw,
  ShieldCheck,
  Sparkles,
  Swords,
  Tv,
  Users,
  Volume2,
  VolumeX,
  X,
} from 'lucide-react';
import type { GameMode } from '../types';

interface SlideScene {
  id: string;
  title: string;
  subtitle: string;
  bullets: string[];
  narration: string;
  durationMs: number;
  icon:
    | 'join'
    | 'buzz'
    | 'jeopardy'
    | 'feud'
    | 'fastmoney'
    | 'podium'
    | 'millionaire'
    | 'safehaven'
    | 'floor'
    | 'bingo'
    | 'dond'
    | 'smarter5th'
    | 'mafia'
    | 'scatter';
}

const JEOPARDY_SCENES: SlideScene[] = [
  {
    id: 'j1',
    title: 'Welcome to Game Night Live',
    subtitle: 'Join via 6-Digit PIN or QR Code',
    bullets: [
      'Scan the lobby QR code or enter the 6-digit PIN on any phone.',
      'Projector Mode displays the board while hiding answer keys.',
    ],
    narration:
      'Welcome to Game Night Live! Players join instantly on their phones by scanning the lobby QR code or entering the six-digit Game PIN.',
    durationMs: 7500,
    icon: 'join',
  },
  {
    id: 'j2',
    title: 'Select Categories & Clues',
    subtitle: 'Climb from ₱200 up to ₱1,000',
    bullets: [
      'Pick a category tile from ₱200 to ₱1,000 in Philippine Peso.',
      'Watch out for hidden Daily Doubles where only you wager!',
    ],
    narration:
      'In Jeopardy Mode, the host selects a category clue ranging from two hundred to one thousand pesos. Watch out for hidden Daily Doubles where you set your own wager.',
    durationMs: 8500,
    icon: 'jeopardy',
  },
  {
    id: 'j3',
    title: 'Race to the Wireless Buzzer',
    subtitle: 'Fair First-Buzz & Steal Windows',
    bullets: [
      'Tap BUZZ as soon as the buzzer unlocks on your phone.',
      'Miss an answer and other players get a timed Steal Window!',
    ],
    narration:
      'Tap the big green buzzer on your phone as soon as it unlocks. If you miss a clue, remaining contestants get a timed steal window to capture the points.',
    durationMs: 8500,
    icon: 'buzz',
  },
  {
    id: 'j4',
    title: 'Winners Podium & Exports',
    subtitle: 'Crowns, Confetti & Match Reports',
    bullets: [
      'Top three contestants take the Winners Podium at the finale.',
      'Completed matches save automatically to History for Excel and PDF export.',
    ],
    narration:
      'When the board clears, the top three contestants celebrate on the winners podium with confetti, and full results are saved to History. Good luck!',
    durationMs: 8000,
    icon: 'podium',
  },
];

const FEUD_SCENES: SlideScene[] = [
  {
    id: 'f1',
    title: 'Two Teams Enter the Stage',
    subtitle: 'Join Lobby & Pick Your Team',
    bullets: [
      'Scan the QR code or enter the 6-digit PIN to join Team A or Team B.',
      'Projector Mode keeps unrevealed survey answers hidden.',
    ],
    narration:
      'Welcome to Family Feud on Game Night Live! Contestants join with the six-digit PIN and line up on Team A or Team B.',
    durationMs: 7500,
    icon: 'join',
  },
  {
    id: 'f2',
    title: 'Face-Off & Play or Pass',
    subtitle: 'Win the Buzzer to Take Control',
    bullets: [
      'One player from each team steps up for the Face-Off buzzer.',
      'The winning team decides whether to Play the board or Pass.',
    ],
    narration:
      'Each round opens with a Face-Off buzzer duel. The team with the top survey match decides whether to play the board or pass to their rivals.',
    durationMs: 8500,
    icon: 'feud',
  },
  {
    id: 'f3',
    title: 'Survey Tiles, 3 Strikes & Steal',
    subtitle: 'Sweep the Board or Lose the Pot',
    bullets: [
      'Guess top survey answers to build the round pot in Philippine Peso.',
      'Three X strikes give the opposing team one chance to steal the entire pot!',
    ],
    narration:
      'Call out survey answers to flip tiles and build the pot. Three X strikes trigger a dramatic steal opportunity where one right answer wins the round.',
    durationMs: 8500,
    icon: 'buzz',
  },
  {
    id: 'f4',
    title: 'Fast Money Bonus & Podium',
    subtitle: 'Beat the Clock for the Grand Bonus',
    bullets: [
      'Two players answer five rapid-fire prompts before the timer runs out.',
      'Reach the target score to win the Fast Money peso bonus!',
    ],
    narration:
      'In Fast Money, two finalists tackle five rapid-fire survey prompts against the clock. Hit the target threshold to claim the grand peso bonus and trophy!',
    durationMs: 8500,
    icon: 'fastmoney',
  },
];

const MILLIONAIRE_SCENES: SlideScene[] = [
  {
    id: 'm1',
    title: 'Claim the Hot Seat',
    subtitle: 'Fastest Finger Race or Host Selection',
    bullets: [
      'Players join via PIN or QR code and race on Fastest Finger First buzzers.',
      'The fastest contestant steps into the Hot Seat to face 15 progressive questions.',
    ],
    narration:
      'Welcome to Who Wants to Be a Millionaire on Game Night Live! Contestants race on Fastest Finger First buzzers to claim the Hot Seat.',
    durationMs: 8000,
    icon: 'millionaire',
  },
  {
    id: 'm2',
    title: 'Climb the ₱1,000,000 Prize Ladder',
    subtitle: 'Two Safe Havens Protect Your Winnings',
    bullets: [
      'Answer 15 multiple-choice questions rising from ₱1,000 up to ₱1,000,000.',
      'Question 5 (₱10,000) and Question 10 (₱150,000) lock in guaranteed Safe Havens.',
    ],
    narration:
      'Climb fifteen questions from one thousand to one million pesos. Reach question five or question ten to lock in guaranteed Safe Haven winnings.',
    durationMs: 8500,
    icon: 'safehaven',
  },
  {
    id: 'm3',
    title: 'Use Your Three Classic Lifelines',
    subtitle: '50:50, Phone a Friend & Ask the Audience',
    bullets: [
      '50:50 eliminates two wrong choices; Phone a Friend starts a live countdown.',
      'Ask the Audience lets every connected player vote A, B, C, or D on their phones!',
    ],
    narration:
      'Stuck on a tough clue? Use fifty-fifty to remove two wrong options, Phone a Friend for a timed call, or Ask the Audience for a live crowd poll.',
    durationMs: 9000,
    icon: 'buzz',
  },
  {
    id: 'm4',
    title: 'Final Answer or Walk Away',
    subtitle: 'Lock In Your Choice or Keep Your Bank',
    bullets: [
      'Lock your Final Answer before the host reveals whether you advance.',
      'Unsure? Choose Walk Away before locking in to keep every peso won so far!',
    ],
    narration:
      'Lock in your Final Answer to advance, or choose Walk Away before locking to keep your banked pesos safely. Good luck reaching one million!',
    durationMs: 8500,
    icon: 'podium',
  },
];

const THE_FLOOR_SCENES: SlideScene[] = [
  {
    id: 'fl1',
    title: 'Claim Territory on The Floor',
    subtitle: 'Host Enters Player Names — Pure Picture Duels',
    bullets: [
      'Host enters contestant names right before starting—no QR code or phone buzzer needed.',
      'Duel across 12+ picture categories like Flags, Food, Animals, Landmarks, and Objects.',
    ],
    narration:
      'Welcome to The Floor on Game Night Live! Contestants duel face to face across pure picture categories—no reading required, just look at the picture and say what it is!',
    durationMs: 8000,
    icon: 'floor',
  },
  {
    id: 'fl2',
    title: 'Dual 45-Second Clocks',
    subtitle: 'Alternate Turns on Every Correct Answer',
    bullets: [
      'Player A starts with 45 seconds ticking down while naming the on-screen picture.',
      'As soon as you say what the picture is correctly, your clock pauses and your opponent’s clock starts!',
    ],
    narration:
      'Both duelists begin with a forty-five second clock. Say what the picture shows aloud—once correct, your clock stops and play immediately switches to your opponent.',
    durationMs: 8500,
    icon: 'buzz',
  },
  {
    id: 'fl3',
    title: 'Pass Costs a 3-Second Penalty',
    subtitle: 'Skip Tough Pictures at Your Own Risk',
    bullets: [
      'Stumped on a picture? Say Pass or tap Pass on your phone to reveal the next picture.',
      'Passing deducts 3 seconds directly from your active clock, and you keep the turn until you name one!',
    ],
    narration:
      'Stumped on a picture? You can pass to reveal the next picture, but every pass costs a three-second penalty on your clock while keeping the turn on you.',
    durationMs: 8500,
    icon: 'jeopardy',
  },
  {
    id: 'fl4',
    title: 'Outlast Your Rival to Win',
    subtitle: 'First Clock to Zero is Eliminated',
    bullets: [
      'The first player whose clock reaches 0.0 seconds is eliminated from the duel.',
      'The winner captures the category territory and collects the Philippine Peso prize!',
    ],
    narration:
      'The first player whose clock hits zero seconds is eliminated. Outlast your opponent to conquer their territory and claim the peso prize!',
    durationMs: 8000,
    icon: 'podium',
  },
];

const BINGO_SCENES: SlideScene[] = [
  {
    id: 'b1',
    title: 'Unique Phone Cards & Card Codes',
    subtitle: 'Shuffle or Replay Saved Codes Before Start',
    bullets: [
      'Every player who joins receives a guaranteed unique Bingo card—no duplicates in the room.',
      'Save your Card Code to replay your favorite grid later. Cards lock once a round starts!',
    ],
    narration:
      'Welcome to Bingo on Game Night Live! Every player gets a unique Bingo card with a shareable Card Code. Swap or load codes before a round begins, because cards lock once play starts.',
    durationMs: 8500,
    icon: 'bingo',
  },
  {
    id: 'b2',
    title: '3D Roulette & Persistent Balls',
    subtitle: 'Watch the Screen & Daub Your Phone Manually',
    bullets: [
      'Balls spill out of the 3D roulette cage and remain visible on the main screen all round.',
      'Check your phone card and tap each drawn number yourself—numbers never auto-mark!',
    ],
    narration:
      'Watch the 3D roulette spin and drop balls onto the board. Every drawn ball stays visible on screen. Check your phone card and manually tap each matching number!',
    durationMs: 8500,
    icon: 'join',
  },
  {
    id: 'b3',
    title: 'Call BINGO — Beware False Claims!',
    subtitle: 'False Bingo Replaces 1 Correct Number',
    bullets: [
      'Complete the active round pattern (Line, 4 Corners, Blackout, and more), then tap BINGO!',
      'Press BINGO too early and one random correct number on your card is replaced with a new number and unmarked.',
    ],
    narration:
      'Once you complete the round pattern—from a single line to full blackout—hit the BINGO button! Call BINGO without a valid pattern and one random correct number on your card is replaced with a new number and unmarked.',
    durationMs: 9500,
    icon: 'buzz',
  },
  {
    id: 'b4',
    title: 'Winner Showcase & Closeness Ranking',
    subtitle: 'Multi-Round Play & Variant Modes',
    bullets: [
      'Valid Bingo triggers confetti, displays the winner’s card, and ranks every player by closeness.',
      'Try Standard Bingo, Speed 30 Sprint, Lucky 90 Hall, or Golden Ball Jackpot!',
    ],
    narration:
      'A valid Bingo showers confetti, showcases the winning card, and shows a closeness ranking of how near every player was. Play multiple rounds across four exciting Bingo variants!',
    durationMs: 8500,
    icon: 'podium',
  },
];

const DOND_SCENES: SlideScene[] = [
  {
    id: 'd1',
    title: 'Claim Your Gold Briefcase',
    subtitle: 'Original Solo · The Syndicate · Briefcase Battle',
    bullets: [
      'Original: Pick 1 of 26 briefcases on your phone to keep until the end.',
      'Syndicate Co-Op & Battle: Vote on a shared Lucky Case or claim secret individual cases!',
    ],
    narration:
      'Welcome to Deal or No Deal on Game Night Live! Choose your personal gold briefcase on your phone, or team up in The Syndicate and Briefcase Battle.',
    durationMs: 8500,
    icon: 'dond',
  },
  {
    id: 'd2',
    title: 'Suspenseful Openings & Proportionate Sound',
    subtitle: 'Eliminate Low Peso Cases & Protect the Top Board',
    bullets: [
      'Each briefcase trembles with dramatic suspense before revealing its Peso amount.',
      'Low values play upbeat cheers; knocking out top prizes triggers a tense groan!',
    ],
    narration:
      'Every briefcase opens in suspense! Knocking out low amounts earns celebration cheers, while losing a top prize triggers a dramatic warning.',
    durationMs: 8500,
    icon: 'jeopardy',
  },
  {
    id: 'd3',
    title: 'The Banker Rings — Deal or No Deal?',
    subtitle: 'Proportionate Offers Scaled by Round & Remaining Board',
    bullets: [
      'After every round, the phone rings and flashes the Banker’s Philippine Peso offer.',
      'In Syndicate, vote secretly in 15 seconds. In Briefcase Battle, Deal locks payout and opens your case!',
    ],
    narration:
      'After every round, the Banker calls with a proportionate peso offer! In Syndicate, vote secretly in fifteen seconds. In Briefcase Battle, taking a Deal immediately opens your briefcase!',
    durationMs: 9500,
    icon: 'buzz',
  },
  {
    id: 'd4',
    title: 'Final Two: Keep or Swap & Finale',
    subtitle: 'Beat the Banker & Reveal Your Case',
    bullets: [
      'Reach the Final Two briefcases to choose whether to Keep your case or Swap.',
      'The final case opens with full suspense to see if you outsmarted the Banker!',
    ],
    narration:
      'Reach the final two briefcases to Keep or Swap, then watch the dramatic final reveal to see if you beat the Banker!',
    durationMs: 8000,
    icon: 'podium',
  },
];

const SMARTER_5TH_SCENES: SlideScene[] = [
  {
    id: 's1',
    title: 'Sequential Grades & 4-Category Vote',
    subtitle: 'Start in 1st Grade · Vote Before Every Question',
    bullets: [
      'Each round opens with the current Grade level—starting in 1st Grade before unlocking 2nd through 5th.',
      'Before every question, the Host projects 4 random categories and surviving players vote on their phone.',
    ],
    narration:
      'Welcome to Are You Smarter Than a 5th Grader on Game Night Live! Every round begins with one grade at a time, starting in first grade. Before each question, surviving players vote on their phones across four random categories.',
    durationMs: 10000,
    icon: 'smarter5th',
  },
  {
    id: 's2',
    title: 'Host Controls, Key & Sudden Death',
    subtitle: 'Secret Host Answer Key · Wrong Answer Eliminates',
    bullets: [
      'The Host sees the secret correct answer and controls when categories, questions, answers, and rounds appear.',
      'All surviving players answer simultaneously—one wrong answer or timeout drops you out of sudden death!',
    ],
    narration:
      'The host sees the secret answer key and controls when each category vote, question, and reveal appears. Every survivor answers before the clock locks—miss once and you drop out!',
    durationMs: 9500,
    icon: 'buzz',
  },
  {
    id: 's3',
    title: '1x Cheat Lifeline & Grade Survivors',
    subtitle: 'Phone-a-Classmate · Celebrate Round Survivors',
    bullets: [
      'Tap Cheat once per match during Grades 1–5 for a private classmate suggestion (75% accurate).',
      'After two questions in a grade, the screen celebrates all Grade Survivors before advancing to the next grade.',
    ],
    narration:
      'Need help on a tough clue? Tap Cheat once during Grades one through five for a private classmate tip. At the end of each grade, the screen celebrates every survivor before advancing upward!',
    durationMs: 9500,
    icon: 'join',
  },
  {
    id: 's4',
    title: '6th Grade Final Bonus (+500 pts)',
    subtitle: 'Final Category Vote · No Cheat Allowed',
    bullets: [
      '5th Grade survivors vote on a 6th Grade Final category worth +500 bonus points.',
      'Cheat is disabled in the Final Round—missing earns 0 bonus pts while keeping your banked score!',
    ],
    narration:
      'Survivors of fifth grade vote on a sixth grade final challenge worth five hundred bonus points with no cheating allowed. Highest total score takes the crown!',
    durationMs: 9000,
    icon: 'podium',
  },
];

const MAFIA_SCENES: SlideScene[] = [
  {
    id: 'mw1',
    title: 'Join Lobby & Deal Secret Roles',
    subtitle: '5–20+ Players · Mafia Noir or Werewolf Village',
    bullets: [
      'Host picks Mafia or Werewolf theme and toggles Doctor, Detective, Vigilante, and Jester.',
      'Each phone shows a Tap to Reveal card—Mafia teammates privately see each other!',
    ],
    narration:
      'Welcome to Mafia and Werewolf on Game Night Live! The host configures special roles and deals hidden identity cards straight to each player phone, while fellow Mafia teammates privately see who is on their team.',
    durationMs: 9500,
    icon: 'mafia',
  },
  {
    id: 'mw2',
    title: 'AI Voice Night Phase',
    subtitle: 'Sequential Eyes-Closed Turns on Your Phone',
    bullets: [
      'The AI voice moderator guides Sleep, Mafia consensus target, Doctor save, Detective check, and Vigilante shot.',
      'Only active waking roles unlock their phones while sleeping players stay on a dark Eyes Closed screen.',
    ],
    narration:
      'When night falls, the AI voice moderator instructs everyone to close their eyes and calls each waking role in turn—letting Mafia coordinate a hit, the Doctor heal, and the Detective secretly inspect alignment.',
    durationMs: 10000,
    icon: 'join',
  },
  {
    id: 'mw3',
    title: 'Morning Report & Day Discussion',
    subtitle: 'Debate Alibis or Vote to Skip Timer',
    bullets: [
      'The morning screen reveals who was eliminated overnight—or announces someone was saved!',
      'Debate live in the room while the discussion timer runs, or reach a 50% majority Skip-to-Vote.',
    ],
    narration:
      'At dawn, the stage reveals whether someone perished in the night or survived thanks to a save. Players debate in person and can vote on their phones to jump straight to elimination ballots.',
    durationMs: 9500,
    icon: 'buzz',
  },
  {
    id: 'mw4',
    title: 'Secret Ballot, Runoffs & Victory',
    subtitle: 'Town vs. Mafia vs. Jester Finale',
    bullets: [
      'Cast secret ballots on your phone—tied votes trigger an automatic Runoff Vote or No Elimination.',
      'Town wins by eliminating all Mafia; Mafia wins at parity; Jester wins immediately if voted out!',
    ],
    narration:
      'Everyone votes secretly on their phones with live public tallies revealed after ballots lock. Watch out for the Jester, who steals an instant solo victory if the town votes them out!',
    durationMs: 9500,
    icon: 'podium',
  },
];

const SCATTERGORIES_SCENES: SlideScene[] = [
  {
    id: 'sc1',
    title: 'Roll the 20-Sided Letter Die',
    subtitle: '2–20+ Players · 5 Built-In Packs (Incl. Philippines & PH Agri)',
    bullets: [
      'Host picks rounds, questions (10 or 12), seconds per question, and a pack or custom list.',
      'The giant 20-sided die rolls a fresh letter every round without repeats.',
    ],
    narration:
      'Welcome to Scattergories on Game Night Live! Choose from Classic, Pop Culture, Family, Philippines, Philippine Agriculture, or your own custom list, then roll the giant die for each round letter.',
    durationMs: 9000,
    icon: 'scatter',
  },
  {
    id: 'sc2',
    title: 'Answer One Prompt at a Time',
    subtitle: 'Adjustable Timer · Auto-Advances When All Submit',
    bullets: [
      'Everyone answers the same category together with a customizable per-question countdown.',
      'As soon as every player submits, the game automatically pushes through to the next prompt!',
    ],
    narration:
      'Each category appears one at a time on your phone and the main screen. Submit your answer before time runs out—or as soon as everyone is in, the game automatically jumps straight to the next question.',
    durationMs: 9000,
    icon: 'join',
  },
  {
    id: 'sc3',
    title: 'Auto-Dupes & 10-Second Challenges',
    subtitle: 'Fair Scoring · Optional Alliteration Bonus',
    bullets: [
      'Exact duplicates (ignoring The, A, An) are crossed out automatically for zero points.',
      'Tap Challenge! on any questionable word to trigger a 10-second majority vote—ties stay Valid.',
    ],
    narration:
      'When time expires, identical answers cancel out automatically. During category review, anyone can challenge a dubious answer for a quick ten-second vote, while valid multi-word alliterations can earn bonus points.',
    durationMs: 9500,
    icon: 'buzz',
  },
  {
    id: 'sc4',
    title: 'Round Leaderboard & Superlatives',
    subtitle: 'Host Overrides · Winner’s Podium',
    bullets: [
      'The host can override rulings or manually link near-duplicates like Coke and Coca-Cola.',
      'Climb the leaderboard each round to win the podium and special end-game awards.',
    ],
    narration:
      'The host can link near-duplicates or override rulings at any time before scores update. After the final round, celebrate on the winner podium with awards for unique answers, alliteration, and speed!',
    durationMs: 9000,
    icon: 'podium',
  },
];

function selectFemaleEnglishVoice(voices: SpeechSynthesisVoice[]): SpeechSynthesisVoice | null {
  const english = voices.filter((v) => v.lang.toLowerCase().startsWith('en'));
  if (english.length === 0) return null;
  const preferredHints = [
    'female',
    'samantha',
    'victoria',
    'karen',
    'moira',
    'tessa',
    'zira',
    'jenny',
    'aria',
    'susan',
    'hazel',
    'libby',
    'google us english',
    'google uk english female',
  ];
  for (const hint of preferredHints) {
    const match = english.find((v) => v.name.toLowerCase().includes(hint));
    if (match) return match;
  }
  return english[0];
}

// Module-level strong reference prevents Chromium GC from killing SpeechSynthesisUtterance mid-sentence
const ACTIVE_UTTERANCES = new Set<SpeechSynthesisUtterance>();

interface HowToPlayModalProps {
  open: boolean;
  mode: GameMode;
  syncedState?: {
    open: boolean;
    playing: boolean;
    slideIndex: number;
  };
  onSyncChange?: (next: { open: boolean; playing: boolean; slideIndex: number }) => void;
  onClose: () => void;
}

export const HowToPlayModal: React.FC<HowToPlayModalProps> = ({
  open,
  mode,
  syncedState,
  onSyncChange,
  onClose,
}) => {
  const [selectedMode, setSelectedMode] = useState<GameMode>(mode);
  const [localPlaying, setLocalPlaying] = useState(true);
  const [localSlideIndex, setLocalSlideIndex] = useState(0);
  const [replayNonce, setReplayNonce] = useState(0);
  const [slideProgress, setSlideProgress] = useState(0);
  const [voiceEnabled, setVoiceEnabled] = useState(true);
  const [voices, setVoices] = useState<SpeechSynthesisVoice[]>([]);

  const isSyncedSlave = Boolean(syncedState && !onSyncChange);
  const useSyncedValues = Boolean(syncedState && (isSyncedSlave || syncedState.open));
  const playing = useSyncedValues ? syncedState!.playing : localPlaying;
  const slideIndex = useSyncedValues ? syncedState!.slideIndex : localSlideIndex;

  const scenes = useMemo(
    () =>
      selectedMode === 'family_feud'
        ? FEUD_SCENES
        : selectedMode === 'millionaire'
          ? MILLIONAIRE_SCENES
          : selectedMode === 'the_floor'
            ? THE_FLOOR_SCENES
            : selectedMode === 'bingo'
              ? BINGO_SCENES
              : selectedMode === 'deal_or_no_deal'
                ? DOND_SCENES
                : selectedMode === 'smarter_5th_grader'
                  ? SMARTER_5TH_SCENES
                  : selectedMode === 'mafia_werewolf'
                    ? MAFIA_SCENES
                    : selectedMode === 'scattergories'
                      ? SCATTERGORIES_SCENES
                      : JEOPARDY_SCENES,
    [selectedMode]
  );

  const safeSlideIndex = Math.max(0, Math.min(slideIndex, scenes.length - 1));
  const currentScene = scenes[safeSlideIndex];

  const elapsedRef = useRef(0);
  const lastFrameRef = useRef<number | null>(null);
  const activeKeyRef = useRef<string | null>(null);
  const speechStartedRef = useRef(false);
  const speechCompletedRef = useRef(false);
  const speechUsingBoundaryRef = useRef(false);
  const speakTimeoutRef = useRef<number | null>(null);
  const advanceTimeoutRef = useRef<number | null>(null);
  const voicesRef = useRef<SpeechSynthesisVoice[]>([]);

  const playingRef = useRef(playing);
  const openRef = useRef(open);
  const voiceEnabledRef = useRef(voiceEnabled);
  const isSyncedSlaveRef = useRef(isSyncedSlave);
  const safeSlideIndexRef = useRef(safeSlideIndex);
  const scenesLengthRef = useRef(scenes.length);
  const onSyncChangeRef = useRef(onSyncChange);

  useEffect(() => {
    playingRef.current = playing;
    openRef.current = open;
    voiceEnabledRef.current = voiceEnabled;
    isSyncedSlaveRef.current = isSyncedSlave;
    safeSlideIndexRef.current = safeSlideIndex;
    scenesLengthRef.current = scenes.length;
    onSyncChangeRef.current = onSyncChange;
  }, [playing, open, voiceEnabled, isSyncedSlave, safeSlideIndex, scenes.length, onSyncChange]);

  useEffect(() => {
    voicesRef.current = voices;
  }, [voices]);

  useEffect(() => {
    setSelectedMode(mode);
  }, [mode]);

  const clearPendingTimers = () => {
    if (speakTimeoutRef.current !== null) {
      window.clearTimeout(speakTimeoutRef.current);
      speakTimeoutRef.current = null;
    }
    if (advanceTimeoutRef.current !== null) {
      window.clearTimeout(advanceTimeoutRef.current);
      advanceTimeoutRef.current = null;
    }
  };

  const advanceToNextSlide = () => {
    if (isSyncedSlaveRef.current) return;
    const idx = safeSlideIndexRef.current;
    const total = scenesLengthRef.current;
    if (idx < total - 1) {
      const nextIdx = idx + 1;
      setLocalSlideIndex(nextIdx);
      setLocalPlaying(true);
      if (onSyncChangeRef.current) {
        onSyncChangeRef.current({ open: true, playing: true, slideIndex: nextIdx });
      }
    } else {
      setLocalPlaying(false);
      if (onSyncChangeRef.current) {
        onSyncChangeRef.current({ open: true, playing: false, slideIndex: idx });
      }
    }
  };

  // Preload speech synthesis voices
  useEffect(() => {
    if (typeof window === 'undefined' || !('speechSynthesis' in window)) return;
    const loadVoices = () => {
      const list = window.speechSynthesis.getVoices();
      if (list.length > 0) {
        setVoices(list);
        voicesRef.current = list;
      }
    };
    loadVoices();
    window.speechSynthesis.onvoiceschanged = loadVoices;
    return () => {
      window.speechSynthesis.onvoiceschanged = null;
    };
  }, []);

  // Reset to scene 0 when opened locally, clean up speech on close
  useEffect(() => {
    if (open) {
      if (!isSyncedSlaveRef.current) {
        setLocalSlideIndex(0);
        setLocalPlaying(true);
      }
      elapsedRef.current = 0;
      lastFrameRef.current = performance.now();
      setSlideProgress(0);
      activeKeyRef.current = null;
      speechStartedRef.current = false;
      speechCompletedRef.current = false;
    } else {
      clearPendingTimers();
      activeKeyRef.current = null;
      speechStartedRef.current = false;
      speechCompletedRef.current = false;
      if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
        window.speechSynthesis.cancel();
      }
      ACTIVE_UTTERANCES.clear();
    }
  }, [open]);

  // Reset elapsed progress when active slide, mode, or replay changes
  useEffect(() => {
    if (!open) return;
    elapsedRef.current = 0;
    lastFrameRef.current = performance.now();
    setSlideProgress(0);
  }, [open, safeSlideIndex, selectedMode, replayNonce]);

  // Synced TTS voiceover with true Pause/Resume and reliable advance fallback
  useEffect(() => {
    if (typeof window === 'undefined' || !('speechSynthesis' in window)) return;
    const synth = window.speechSynthesis;

    if (!open || !voiceEnabled) {
      clearPendingTimers();
      synth.cancel();
      ACTIVE_UTTERANCES.clear();
      activeKeyRef.current = null;
      speechStartedRef.current = false;
      speechCompletedRef.current = false;
      speechUsingBoundaryRef.current = false;
      return;
    }

    const sceneKey = `${selectedMode}:${safeSlideIndex}:${replayNonce}`;

    if (!playing) {
      clearPendingTimers();
      if (synth.speaking && !synth.paused) {
        synth.pause();
      }
      return;
    }

    // Resume mid-sentence if paused on the exact same slide
    if (activeKeyRef.current === sceneKey && synth.paused) {
      synth.resume();
      return;
    }

    // Avoid restarting if already speaking this exact scene
    if (activeKeyRef.current === sceneKey && !speechCompletedRef.current && (synth.speaking || synth.pending)) {
      return;
    }

    clearPendingTimers();
    synth.cancel();
    ACTIVE_UTTERANCES.clear();

    activeKeyRef.current = sceneKey;
    speechStartedRef.current = false;
    speechCompletedRef.current = false;
    speechUsingBoundaryRef.current = false;

    const narrationText = currentScene.narration;

    // Slight delay after synth.cancel() avoids Chrome's synchronous cancel+speak drop bug
    speakTimeoutRef.current = window.setTimeout(() => {
      speakTimeoutRef.current = null;
      if (!openRef.current || !playingRef.current || !voiceEnabledRef.current || activeKeyRef.current !== sceneKey) {
        return;
      }

      const utterance = new SpeechSynthesisUtterance(narrationText);
      ACTIVE_UTTERANCES.add(utterance);

      const availableVoices = voicesRef.current.length > 0 ? voicesRef.current : synth.getVoices();
      const chosenVoice = selectFemaleEnglishVoice(availableVoices);
      if (chosenVoice) {
        utterance.voice = chosenVoice;
      }
      utterance.lang = 'en-US';
      utterance.rate = 1.0;
      utterance.pitch = 1.08;

      utterance.onstart = () => {
        if (activeKeyRef.current !== sceneKey) return;
        speechStartedRef.current = true;
        lastFrameRef.current = performance.now();
      };

      utterance.onboundary = (event) => {
        if (activeKeyRef.current !== sceneKey || speechCompletedRef.current) return;
        if (typeof event.charIndex === 'number' && narrationText.length > 0) {
          speechUsingBoundaryRef.current = true;
          const charEnd = event.charIndex + (event.charLength || 0);
          const pct = Math.min(98, Math.max(2, Math.round((charEnd / narrationText.length) * 100)));
          setSlideProgress(pct);
        }
      };

      utterance.onend = () => {
        ACTIVE_UTTERANCES.delete(utterance);
        if (activeKeyRef.current !== sceneKey || speechCompletedRef.current) return;
        speechCompletedRef.current = true;
        setSlideProgress(100);
        if (advanceTimeoutRef.current !== null) {
          window.clearTimeout(advanceTimeoutRef.current);
        }
        advanceTimeoutRef.current = window.setTimeout(() => {
          advanceTimeoutRef.current = null;
          if (openRef.current && playingRef.current && activeKeyRef.current === sceneKey) {
            advanceToNextSlide();
          }
        }, 420);
      };

      utterance.onerror = () => {
        ACTIVE_UTTERANCES.delete(utterance);
        if (activeKeyRef.current !== sceneKey) return;
        speechStartedRef.current = false;
      };

      synth.speak(utterance);
    }, 60);
  }, [open, playing, safeSlideIndex, selectedMode, replayNonce, voiceEnabled, currentScene.narration]);

  // Cleanup on unmount
  useEffect(() => {
    return () => {
      clearPendingTimers();
      ACTIVE_UTTERANCES.clear();
      if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
        window.speechSynthesis.cancel();
      }
    };
  }, []);

  // Slide progress & fallback advance timer (guards against dropped SpeechSynthesis onend or blocked TTS)
  useEffect(() => {
    if (!open || !playing) {
      lastFrameRef.current = null;
      return;
    }

    lastFrameRef.current = performance.now();
    const hasSpeechApi = typeof window !== 'undefined' && 'speechSynthesis' in window;
    const estSpeechMs = Math.max(4500, currentScene.narration.length * 64);
    const maxSlideMs = Math.max(currentScene.durationMs + 2500, Math.round(currentScene.narration.length * 80) + 2500);
    let advancing = false;

    const timer = window.setInterval(() => {
      if (advancing) return;
      const now = performance.now();
      const dt = lastFrameRef.current ? now - lastFrameRef.current : 80;
      lastFrameRef.current = now;
      elapsedRef.current += dt;

      if (voiceEnabled && hasSpeechApi) {
        if (!speechUsingBoundaryRef.current && !speechCompletedRef.current) {
          const smoothPct = Math.min(96, (elapsedRef.current / estSpeechMs) * 96);
          setSlideProgress(smoothPct);
        }

        const synthBusy = window.speechSynthesis.speaking || window.speechSynthesis.pending;
        const timedOutWithoutStart =
          !speechStartedRef.current && elapsedRef.current >= currentScene.durationMs;
        const speechFinishedQuietly =
          speechStartedRef.current &&
          !speechCompletedRef.current &&
          elapsedRef.current >= 2200 &&
          !synthBusy;
        const hitMaxCeiling =
          !speechCompletedRef.current && elapsedRef.current >= maxSlideMs;

        if ((timedOutWithoutStart || speechFinishedQuietly || hitMaxCeiling) && !isSyncedSlaveRef.current) {
          advancing = true;
          speechCompletedRef.current = true;
          setSlideProgress(100);
          if (hitMaxCeiling) {
            window.speechSynthesis.cancel();
            ACTIVE_UTTERANCES.clear();
          }
          advanceToNextSlide();
        }
      } else {
        const pct = Math.min(100, (elapsedRef.current / currentScene.durationMs) * 100);
        setSlideProgress(pct);
        if (elapsedRef.current >= currentScene.durationMs && !isSyncedSlaveRef.current) {
          advancing = true;
          advanceToNextSlide();
        }
      }
    }, 80);

    return () => window.clearInterval(timer);
  }, [open, playing, safeSlideIndex, selectedMode, replayNonce, voiceEnabled, currentScene.durationMs, currentScene.narration.length]);

  if (!open) return null;

  const setPlayingState = (nextPlaying: boolean) => {
    if (nextPlaying && safeSlideIndex === scenes.length - 1 && slideProgress >= 99) {
      jumpToSlide(0);
      return;
    }
    setLocalPlaying(nextPlaying);
    if (onSyncChange) {
      onSyncChange({ open: true, playing: nextPlaying, slideIndex: safeSlideIndex });
    }
  };

  const jumpToSlide = (idx: number) => {
    clearPendingTimers();
    elapsedRef.current = 0;
    activeKeyRef.current = null;
    speechStartedRef.current = false;
    speechCompletedRef.current = false;
    setSlideProgress(0);
    ACTIVE_UTTERANCES.clear();
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      window.speechSynthesis.cancel();
    }
    setLocalSlideIndex(idx);
    setLocalPlaying(true);
    setReplayNonce((n) => n + 1);
    if (onSyncChange) {
      onSyncChange({ open: true, playing: true, slideIndex: idx });
    }
  };

  const handleReplay = () => {
    jumpToSlide(0);
  };

  const handleClose = () => {
    clearPendingTimers();
    activeKeyRef.current = null;
    speechStartedRef.current = false;
    speechCompletedRef.current = false;
    ACTIVE_UTTERANCES.clear();
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      window.speechSynthesis.cancel();
    }
    if (onSyncChange) {
      onSyncChange({ open: false, playing: false, slideIndex: 0 });
    }
    onClose();
  };

  const renderSceneGraphic = (icon: SlideScene['icon']) => {
    switch (icon) {
      case 'join':
        return <Users className="h-14 w-14 text-amber-300" />;
      case 'buzz':
        return <Bell className="h-14 w-14 text-emerald-300" />;
      case 'jeopardy':
        return <Tv className="h-14 w-14 text-amber-300" />;
      case 'feud':
        return <Sparkles className="h-14 w-14 text-emerald-300" />;
      case 'fastmoney':
        return <HelpCircle className="h-14 w-14 text-amber-300" />;
      case 'podium':
        return <Award className="h-14 w-14 text-amber-300" />;
      case 'millionaire':
        return <Crown className="h-14 w-14 text-amber-300" />;
      case 'safehaven':
        return <ShieldCheck className="h-14 w-14 text-emerald-300" />;
      case 'floor':
        return <Swords className="h-14 w-14 text-cyan-300" />;
      case 'bingo':
        return <CircleDot className="h-14 w-14 text-rose-300" />;
      case 'dond':
        return <Briefcase className="h-14 w-14 text-amber-300" />;
      case 'smarter5th':
        return <GraduationCap className="h-14 w-14 text-emerald-300" />;
      case 'mafia':
        return <Moon className="h-14 w-14 text-rose-300" />;
      case 'scatter':
        return <Dices className="h-14 w-14 text-amber-300" />;
    }
  };

  const totalProgressPct =
    ((safeSlideIndex + slideProgress / 100) / scenes.length) * 100;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/90 backdrop-blur-sm p-3 sm:p-6">
      <div className="w-full max-w-3xl rounded-2xl border border-slate-800 bg-slate-900 shadow-2xl overflow-hidden flex flex-col max-h-[92vh]">
        {/* Header */}
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-800 px-5 py-3.5">
          <div className="flex items-center gap-3">
            <span className="font-display text-lg font-bold text-white">How to Play</span>
            {!isSyncedSlave && (
              <div className="inline-flex flex-wrap rounded-lg border border-slate-800 bg-slate-950 p-0.5 gap-0.5">
                <button
                  type="button"
                  onClick={() => {
                    setSelectedMode('jeopardy');
                    jumpToSlide(0);
                  }}
                  className={`rounded-md px-2.5 py-1 text-xs font-semibold transition-colors whitespace-nowrap ${
                    selectedMode === 'jeopardy'
                      ? 'bg-blue-900 text-amber-300'
                      : 'text-slate-400 hover:text-white'
                  }`}
                >
                  Jeopardy
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setSelectedMode('family_feud');
                    jumpToSlide(0);
                  }}
                  className={`rounded-md px-2.5 py-1 text-xs font-semibold transition-colors whitespace-nowrap ${
                    selectedMode === 'family_feud'
                      ? 'bg-blue-900 text-amber-300'
                      : 'text-slate-400 hover:text-white'
                  }`}
                >
                  Family Feud
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setSelectedMode('millionaire');
                    jumpToSlide(0);
                  }}
                  className={`rounded-md px-2.5 py-1 text-xs font-semibold transition-colors whitespace-nowrap ${
                    selectedMode === 'millionaire'
                      ? 'bg-blue-900 text-amber-300'
                      : 'text-slate-400 hover:text-white'
                  }`}
                >
                  Who Wants to Be a Millionaire
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setSelectedMode('the_floor');
                    jumpToSlide(0);
                  }}
                  className={`rounded-md px-2.5 py-1 text-xs font-semibold transition-colors whitespace-nowrap ${
                    selectedMode === 'the_floor'
                      ? 'bg-cyan-500 text-slate-950'
                      : 'text-slate-400 hover:text-white'
                  }`}
                >
                  The Floor
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setSelectedMode('bingo');
                    jumpToSlide(0);
                  }}
                  className={`rounded-md px-2.5 py-1 text-xs font-semibold transition-colors whitespace-nowrap ${
                    selectedMode === 'bingo'
                      ? 'bg-rose-500 text-white'
                      : 'text-slate-400 hover:text-white'
                  }`}
                >
                  Bingo
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setSelectedMode('deal_or_no_deal');
                    jumpToSlide(0);
                  }}
                  className={`rounded-md px-2.5 py-1 text-xs font-semibold transition-colors whitespace-nowrap ${
                    selectedMode === 'deal_or_no_deal'
                      ? 'bg-amber-400 text-slate-950'
                      : 'text-slate-400 hover:text-white'
                  }`}
                >
                  Deal or No Deal
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setSelectedMode('smarter_5th_grader');
                    jumpToSlide(0);
                  }}
                  className={`rounded-md px-2.5 py-1 text-xs font-semibold transition-colors whitespace-nowrap ${
                    selectedMode === 'smarter_5th_grader'
                      ? 'bg-emerald-500 text-slate-950'
                      : 'text-slate-400 hover:text-white'
                  }`}
                >
                  5th Grader?
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setSelectedMode('mafia_werewolf');
                    jumpToSlide(0);
                  }}
                  className={`rounded-md px-2.5 py-1 text-xs font-semibold transition-colors whitespace-nowrap ${
                    selectedMode === 'mafia_werewolf'
                      ? 'bg-rose-500 text-white'
                      : 'text-slate-400 hover:text-white'
                  }`}
                >
                  Mafia &amp; Werewolf
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setSelectedMode('scattergories');
                    jumpToSlide(0);
                  }}
                  className={`rounded-md px-2.5 py-1 text-xs font-semibold transition-colors whitespace-nowrap ${
                    selectedMode === 'scattergories'
                      ? 'bg-amber-400 text-slate-950'
                      : 'text-slate-400 hover:text-white'
                  }`}
                >
                  Scattergories
                </button>
              </div>
            )}
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setVoiceEnabled((v) => !v)}
              className="flex items-center gap-1.5 rounded-lg border border-slate-700 bg-slate-950 px-2.5 py-1.5 text-xs font-medium text-slate-200 hover:bg-slate-800"
            >
              {voiceEnabled ? (
                <Volume2 className="h-3.5 w-3.5 text-amber-400" />
              ) : (
                <VolumeX className="h-3.5 w-3.5 text-slate-500" />
              )}
              {voiceEnabled ? 'Voiceover On' : 'Voiceover Off'}
            </button>

            {!isSyncedSlave && (
              <button
                type="button"
                onClick={handleClose}
                className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-800 hover:text-white"
                aria-label="Close How to Play"
              >
                <X className="h-5 w-5" />
              </button>
            )}
          </div>
        </div>

        {/* Animated Stage Scene */}
        <div className="flex-1 overflow-y-auto bg-gradient-to-b from-blue-950/80 via-slate-950 to-slate-950 p-6 sm:p-10">
          <div className="mx-auto max-w-2xl text-center space-y-6">
            <div className="mx-auto flex h-24 w-24 items-center justify-center rounded-2xl border border-amber-400/40 bg-slate-900/90 shadow-xl">
              {renderSceneGraphic(currentScene.icon)}
            </div>

            <div className="space-y-2">
              <p className="font-mono-num text-xs font-bold text-amber-400">
                SCENE {safeSlideIndex + 1} OF {scenes.length}
              </p>
              <h3 className="font-display text-2xl sm:text-3xl font-extrabold text-white">
                {currentScene.title}
              </h3>
              <p className="text-sm sm:text-base font-medium text-amber-200">
                {currentScene.subtitle}
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-left pt-2">
              {currentScene.bullets.map((b, i) => {
                const segSize = 100 / Math.max(1, currentScene.bullets.length);
                const isActiveBullet =
                  playing &&
                  slideProgress >= i * segSize &&
                  (i === currentScene.bullets.length - 1
                    ? slideProgress <= 100
                    : slideProgress < (i + 1) * segSize);
                return (
                  <div
                    key={i}
                    className={`rounded-xl border p-4 text-sm leading-relaxed transition-all duration-300 ${
                      isActiveBullet
                        ? 'border-amber-400/70 bg-amber-400/10 text-white shadow-md shadow-amber-500/10'
                        : 'border-slate-800 bg-slate-900/80 text-slate-300'
                    }`}
                  >
                    {b}
                  </div>
                );
              })}
            </div>
          </div>
        </div>

        {/* Video Scrubber & Controls */}
        <div className="border-t border-slate-800 bg-slate-900 px-5 py-4 space-y-3">
          {/* Interactive Progress Scrubber */}
          <div className="space-y-1.5">
            <input
              type="range"
              min={0}
              max={scenes.length - 1}
              step={1}
              disabled={isSyncedSlave}
              value={safeSlideIndex}
              onChange={(e) => jumpToSlide(Number(e.target.value))}
              aria-label="Scene Scrubber"
              className="w-full accent-amber-400 cursor-pointer"
            />
            <div className="h-1.5 w-full overflow-hidden rounded-full bg-slate-800">
              <div
                className="h-full bg-amber-400 transition-all duration-100"
                style={{ width: `${totalProgressPct}%` }}
              />
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-2">
              {!isSyncedSlave && (
                <>
                  <button
                    type="button"
                    onClick={() => setPlayingState(!playing)}
                    className="flex items-center gap-1.5 rounded-lg bg-amber-400 px-4 py-2 text-xs font-bold text-slate-950 hover:bg-amber-300 transition-colors"
                  >
                    {playing ? (
                      <>
                        <Pause className="h-3.5 w-3.5 fill-current" />
                        Pause
                      </>
                    ) : (
                      <>
                        <Play className="h-3.5 w-3.5 fill-current" />
                        Play
                      </>
                    )}
                  </button>
                  <button
                    type="button"
                    onClick={handleReplay}
                    className="flex items-center gap-1.5 rounded-lg border border-slate-700 px-3 py-2 text-xs font-semibold text-slate-200 hover:bg-slate-800"
                  >
                    <RotateCcw className="h-3.5 w-3.5" />
                    Replay
                  </button>
                </>
              )}
            </div>

            {/* Scene Dots */}
            <div className="flex items-center gap-2">
              {scenes.map((sc, idx) => (
                <button
                  key={sc.id}
                  type="button"
                  disabled={isSyncedSlave}
                  onClick={() => jumpToSlide(idx)}
                  aria-label={`Go to scene ${idx + 1}`}
                  className={`h-2.5 rounded-full transition-all ${
                    idx === safeSlideIndex
                      ? 'w-7 bg-amber-400'
                      : 'w-2.5 bg-slate-700 hover:bg-slate-500'
                  }`}
                />
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
