import fs from 'fs';
import path from 'path';
import type { GameTemplate, MatchHistoryRecord } from '../src/types.ts';
import { FLOOR_POP_PINOY_PRESET_CATEGORIES, FLOOR_PRESET_CATEGORIES } from '../src/data/floorPresets.ts';
import {
  DEFAULT_DOND_ROUND_QUOTAS,
  STANDARD_DOND_CASE_VALUES,
} from '../src/utils/dond.ts';
import { DEFAULT_MAFIA_SETTINGS } from '../src/utils/mafia.ts';
import { DEFAULT_SCATTERGORIES_SETTINGS } from '../src/data/scattergoriesCategories.ts';
import { EXTRA_BUILTIN_GAMES } from './extraBuiltinGames.ts';

export interface StoredGameTemplate extends GameTemplate {
  lockPin?: string;
}

interface DatabaseSchema {
  games: StoredGameTemplate[];
  history: MatchHistoryRecord[];
}

const DATA_DIR = path.resolve(process.cwd(), 'data');
const DB_FILE = path.join(DATA_DIR, 'stagepulse-db.json');

export function getAdminPincode(): string {
  const configured = (process.env.ADMIN_PINCODE || '').trim();
  return configured.length > 0 ? configured : '9611';
}

const BUILTIN_GAMES: StoredGameTemplate[] = [
  {
    id: 'builtin_jeopardy_showcase',
    title: 'Philippine & Global Pop Trivia',
    description:
      'Five-category broadcast Jeopardy showcase featuring Identification, Multiple Choice, True/False, Fill in the Blank, and Daily Doubles.',
    mode: 'jeopardy',
    createdAt: '2026-01-15T08:00:00.000Z',
    updatedAt: '2026-01-15T08:00:00.000Z',
    isBuiltIn: true,
    jeopardy: {
      settings: {
        buzzerTimerSec: 12,
        answerTimerSec: 15,
        stealTimerSec: 8,
        maxStealsPerQuestion: 2,
        answersInQuestionFormat: true,
      },
      categories: [
        {
          id: 'cat_ph_heritage',
          title: 'Philippine Heritage',
          clues: [
            {
              id: 'c_ph_1',
              value: 200,
              questionType: 'identification',
              clue: 'This walled historic district in Manila was established by Spanish colonizers in 1571.',
              answer: 'What is Intramuros?',
            },
            {
              id: 'c_ph_2',
              value: 400,
              questionType: 'multiple_choice',
              clue: 'Which UNESCO World Heritage site in Ifugao is carved into steep mountain slopes over 2,000 years ago?',
              options: [
                'Banaue & Cordilleras Rice Terraces',
                'Chocolate Hills',
                'Vigan Cobblestone Plaza',
                'Taal Volcano Crater',
              ],
              answer: 'What are the Banaue & Cordilleras Rice Terraces?',
            },
            {
              id: 'c_ph_3',
              value: 600,
              questionType: 'fill_in_the_blank',
              clue: 'Complete the national motto on the Coat of Arms of the Philippines: "Maka-Diyos, Maka-Tao, Makakalikasan at ______."',
              answer: 'What is Makabansa?',
              isDailyDouble: true,
            },
            {
              id: 'c_ph_4',
              value: 800,
              questionType: 'true_false',
              clue: 'True or False: The Philippine Peso sign (₱) was officially adopted before the United States administration in 1903.',
              options: ['True', 'False'],
              answer: 'False — What is 1903 under the Philippine Coinage Act?',
            },
            {
              id: 'c_ph_5',
              value: 1000,
              questionType: 'identification',
              clue: 'This Ilocos Sur city is famous for preserving Spanish colonial bahay na bato mansions along Calle Crisologo.',
              answer: 'What is Vigan?',
            },
          ],
        },
        {
          id: 'cat_science_cosmos',
          title: 'Science & Cosmos',
          clues: [
            {
              id: 'c_sci_1',
              value: 200,
              questionType: 'identification',
              clue: 'The chemical symbol Au represents this precious metal prized in jewelry and electronics.',
              answer: 'What is Gold?',
            },
            {
              id: 'c_sci_2',
              value: 400,
              questionType: 'true_false',
              clue: 'True or False: Venus rotates in the opposite direction to most planets in our solar system.',
              options: ['True', 'False'],
              answer: 'True — What is retrograde rotation?',
            },
            {
              id: 'c_sci_3',
              value: 600,
              questionType: 'multiple_choice',
              clue: 'Which organelle converts nutrients into ATP, earning it the nickname "powerhouse of the cell"?',
              options: ['Mitochondria', 'Golgi Apparatus', 'Ribosome', 'Lysosome'],
              answer: 'What is Mitochondria?',
            },
            {
              id: 'c_sci_4',
              value: 800,
              questionType: 'fill_in_the_blank',
              clue: 'Light travels through a vacuum at approximately ______ kilometers per second.',
              answer: 'What is 300,000 (299,792) km/s?',
            },
            {
              id: 'c_sci_5',
              value: 1000,
              questionType: 'identification',
              clue: 'Named after a Dutch astronomer, this distant icy spherical shell is thought to be the origin of long-period comets.',
              answer: 'What is the Oort Cloud?',
            },
          ],
        },
        {
          id: 'cat_cinema_music',
          title: 'Cinema & Music',
          clues: [
            {
              id: 'c_cin_1',
              value: 200,
              questionType: 'identification',
              clue: 'This 2019 South Korean thriller became the first non-English language film to win the Oscar for Best Picture.',
              answer: 'What is Parasite?',
            },
            {
              id: 'c_cin_2',
              value: 400,
              questionType: 'multiple_choice',
              clue: 'Which OPM band released the iconic 1995 album "Cutterpillow" featuring "Ang Huling El Bimbo"?',
              options: ['Eraserheads', 'Rivermaya', 'Parokya ni Edgar', 'Sugarfree'],
              answer: 'Who are the Eraserheads?',
            },
            {
              id: 'c_cin_3',
              value: 600,
              questionType: 'fill_in_the_blank',
              clue: 'Studio Ghibli co-founder Hayao ______ directed "Spirited Away" and "My Neighbor Totoro".',
              answer: 'Who is Miyazaki?',
            },
            {
              id: 'c_cin_4',
              value: 800,
              questionType: 'identification',
              clue: 'This Broadway and West End musical icon originated the role of Kim in Miss Saigon and sang "Reflection" in Mulan.',
              answer: 'Who is Lea Salonga?',
              isDailyDouble: true,
            },
            {
              id: 'c_cin_5',
              value: 1000,
              questionType: 'true_false',
              clue: 'True or False: A standard grand piano has 88 keys — 52 white keys and 36 black keys.',
              options: ['True', 'False'],
              answer: 'True',
            },
          ],
        },
        {
          id: 'cat_culinary',
          title: 'World & Pinoy Cuisine',
          clues: [
            {
              id: 'c_cul_1',
              value: 200,
              questionType: 'identification',
              clue: 'Simmered in vinegar, soy sauce, garlic, and bay leaves, this dish is widely regarded as the unofficial national dish of the Philippines.',
              answer: 'What is Adobo?',
            },
            {
              id: 'c_cul_2',
              value: 400,
              questionType: 'multiple_choice',
              clue: 'Which Italian cheese is traditionally grated over authentic Carbonara alongside Pecorino?',
              options: ['Parmigiano-Reggiano', 'Mozzarella', 'Gorgonzola', 'Ricotta'],
              answer: 'What is Parmigiano-Reggiano?',
            },
            {
              id: 'c_cul_3',
              value: 600,
              questionType: 'fill_in_the_blank',
              clue: 'Pampanga’s sizzling pork dish made with calamansi, chili, and chicken liver is known as ______.',
              answer: 'What is Sisig?',
            },
            {
              id: 'c_cul_4',
              value: 800,
              questionType: 'true_false',
              clue: 'True or False: Saffron, the world’s most expensive spice by weight, comes from the dried stigmas of a crocus flower.',
              options: ['True', 'False'],
              answer: 'True',
            },
            {
              id: 'c_cul_5',
              value: 1000,
              questionType: 'identification',
              clue: 'This Japanese fermented soybean paste forms the savory base of a classic breakfast soup with tofu and wakame.',
              answer: 'What is Miso?',
            },
          ],
        },
        {
          id: 'cat_tech_games',
          title: 'Tech & Innovation',
          clues: [
            {
              id: 'c_tec_1',
              value: 200,
              questionType: 'identification',
              clue: 'What does the acronym "HTTP" stand for at the start of web addresses?',
              answer: 'What is Hypertext Transfer Protocol?',
            },
            {
              id: 'c_tec_2',
              value: 400,
              questionType: 'multiple_choice',
              clue: 'In computing, how many bits make up a single byte?',
              options: ['8 bits', '4 bits', '16 bits', '32 bits'],
              answer: 'What is 8 bits?',
            },
            {
              id: 'c_tec_3',
              value: 600,
              questionType: 'fill_in_the_blank',
              clue: 'Created by Guido van Rossum in 1991, the programming language ______ was named after a British comedy troupe.',
              answer: 'What is Python?',
            },
            {
              id: 'c_tec_4',
              value: 800,
              questionType: 'true_false',
              clue: 'True or False: Ada Lovelace wrote the first algorithm intended to be processed by Charles Babbage’s Analytical Engine.',
              options: ['True', 'False'],
              answer: 'True',
            },
            {
              id: 'c_tec_5',
              value: 1000,
              questionType: 'identification',
              clue: 'This mathematical constant, roughly 2.71828, serves as the base of natural logarithms.',
              answer: "What is Euler's number (e)?",
            },
          ],
        },
      ],
    },
  },
  {
    id: 'builtin_feud_everyday',
    title: 'Pinoy Fiesta & Everyday Survey Feud',
    description:
      '4-round Family Feud survey showdown (Single, Double, Triple + Fast Money Bonus Round) packed with crowd-pleasing prompts.',
    mode: 'family_feud',
    createdAt: '2026-01-16T08:00:00.000Z',
    updatedAt: '2026-01-16T08:00:00.000Z',
    isBuiltIn: true,
    familyFeud: {
      settings: {
        faceOffTimerSec: 10,
        turnAnswerTimerSec: 20,
        stealTimerSec: 15,
        fastMoneyEnabled: true,
        fastMoneyTimer1Sec: 20,
        fastMoneyTimer2Sec: 25,
        fastMoneyTargetScore: 200,
        fastMoneyBonusAmount: 10000,
        defaultTeamAName: 'Team Agila',
        defaultTeamBName: 'Team Bayani',
      },
      rounds: [
        {
          id: 'ff_r1',
          prompt: 'Name something Filipinos always bring home as Pasalubong after a trip.',
          multiplier: 1,
          answers: [
            { id: 'r1_a1', text: 'Chocolates / Sweets', points: 34 },
            { id: 'r1_a2', text: 'Local Delicacies (Ensaymada / Hopia)', points: 24 },
            { id: 'r1_a3', text: 'Keychains / Ref Magnets', points: 16 },
            { id: 'r1_a4', text: 'T-Shirts / Clothes', points: 11 },
            { id: 'r1_a5', text: 'Coffee / Snacks', points: 9 },
            { id: 'r1_a6', text: 'Perfume / Soap', points: 6 },
          ],
        },
        {
          id: 'ff_r2',
          prompt: 'Name a classic dish you expect to see at every birthday handaan.',
          multiplier: 1,
          answers: [
            { id: 'r2_a1', text: 'Pancit / Spaghetti', points: 32 },
            { id: 'r2_a2', text: 'Lumpia Shanghai', points: 26 },
            { id: 'r2_a3', text: 'Lechon / Crispy Pata', points: 18 },
            { id: 'r2_a4', text: 'Fried Chicken', points: 11 },
            { id: 'r2_a5', text: 'Barbecue', points: 8 },
            { id: 'r2_a6', text: 'Leche Flan / Cake', points: 5 },
          ],
        },
        {
          id: 'ff_r3',
          prompt: 'Name an excuse someone gives for arriving late to an event.',
          multiplier: 2,
          answers: [
            { id: 'r3_a1', text: 'Heavy Traffic', points: 42 },
            { id: 'r3_a2', text: 'Overslept / Alarm Failed', points: 21 },
            { id: 'r3_a3', text: 'Hard to Book a Ride', points: 15 },
            { id: 'r3_a4', text: 'Rain / Flood', points: 11 },
            { id: 'r3_a5', text: 'Took Too Long Getting Ready', points: 7 },
            { id: 'r3_a6', text: 'Flat Tire / Car Trouble', points: 4 },
          ],
        },
        {
          id: 'ff_r4',
          prompt: 'Name something people check on their phone first thing in the morning.',
          multiplier: 3,
          answers: [
            { id: 'r4_a1', text: 'Messages / Group Chats', points: 33 },
            { id: 'r4_a2', text: 'Time / Alarm', points: 25 },
            { id: 'r4_a3', text: 'Social Media Feeds', points: 20 },
            { id: 'r4_a4', text: 'Work Email', points: 10 },
            { id: 'r4_a5', text: 'News / Weather', points: 7 },
            { id: 'r4_a6', text: 'Battery Percentage', points: 5 },
          ],
        },
      ],
      fastMoneyPrompts: [
        {
          id: 'fm_1',
          prompt: 'Name a popular morning drink.',
          topAnswers: [
            { text: 'Coffee', points: 48 },
            { text: 'Water', points: 22 },
            { text: 'Milk / Milo', points: 15 },
            { text: 'Orange Juice', points: 9 },
            { text: 'Tea', points: 6 },
          ],
        },
        {
          id: 'fm_2',
          prompt: 'Name something you find inside a commuter backpack.',
          topAnswers: [
            { text: 'Umbrella', points: 36 },
            { text: 'Powerbank / Charger', points: 28 },
            { text: 'Wallet', points: 18 },
            { text: 'Alcohol / Tissue', points: 11 },
            { text: 'Water Bottle', points: 7 },
          ],
        },
        {
          id: 'fm_3',
          prompt: 'Name an animal known for being loud.',
          topAnswers: [
            { text: 'Dog', points: 39 },
            { text: 'Rooster', points: 31 },
            { text: 'Lion', points: 14 },
            { text: 'Parrot', points: 9 },
            { text: 'Frog', points: 7 },
          ],
        },
        {
          id: 'fm_4',
          prompt: 'Name a place where you must stay quiet.',
          topAnswers: [
            { text: 'Library', points: 44 },
            { text: 'Church', points: 27 },
            { text: 'Movie Theater', points: 16 },
            { text: 'Hospital', points: 8 },
            { text: 'Exam Room', points: 5 },
          ],
        },
        {
          id: 'fm_5',
          prompt: 'Name a topping people love on halo-halo or ice cream.',
          topAnswers: [
            { text: 'Leche Flan', points: 41 },
            { text: 'Ube Ice Cream', points: 27 },
            { text: 'Sprinkles / Nuts', points: 14 },
            { text: 'Chocolate Syrup', points: 11 },
            { text: 'Macapuno / Nata', points: 7 },
          ],
        },
      ],
    },
  },
  {
    id: 'builtin_millionaire_classic',
    title: 'Philippine & World Who Wants to Be a Millionaire',
    description:
      'Classic 15-tier Who Wants to Be a Millionaire ladder (₱1,000 to ₱1,000,000) with Safe Havens at Q5 and Q10, 50:50, Phone a Friend, and live Ask the Audience.',
    mode: 'millionaire',
    createdAt: '2026-01-17T08:00:00.000Z',
    updatedAt: '2026-01-17T08:00:00.000Z',
    isBuiltIn: true,
    millionaire: {
      settings: {
        ladder: [
          1000, 2000, 3000, 5000, 10000, 20000, 35000, 50000, 75000, 150000, 250000,
          400000, 600000, 800000, 1000000,
        ],
        safeHavenIndices: [4, 9],
        questionTimerSec: 0,
        phoneFriendTimerSec: 30,
        audiencePollTimerSec: 20,
      },
      questions: [
        {
          id: 'mq_1',
          question: 'Which color is traditionally worn in the Philippines for good luck on New Year’s Eve?',
          options: ['Polka-dot red', 'Neon green', 'Charcoal gray', 'Matte black'],
          correctIndex: 0,
          explanation: 'Polka-dot red is worn because round patterns symbolize coins and prosperity.',
        },
        {
          id: 'mq_2',
          question: 'How many minutes are in three and a half hours?',
          options: ['180 minutes', '210 minutes', '225 minutes', '240 minutes'],
          correctIndex: 1,
          explanation: '3 × 60 = 180, plus 30 minutes equals 210 minutes.',
        },
        {
          id: 'mq_3',
          question: 'Which planet in our solar system is famously called the "Red Planet"?',
          options: ['Venus', 'Mercury', 'Mars', 'Jupiter'],
          correctIndex: 2,
          explanation: 'Iron oxide dust on Mars gives the planet its reddish appearance.',
        },
        {
          id: 'mq_4',
          question: 'In cooking, what citrus fruit is most commonly squeezed over sizzling pork sisig?',
          options: ['Pomelo', 'Calamansi', 'Grapefruit', 'Yuzu'],
          correctIndex: 1,
          explanation: 'Calamansi provides the signature tangy Filipino citrus flavor.',
        },
        {
          id: 'mq_5',
          question: 'Who painted the monumental 1884 canvas "Spoliarium", housed in the National Museum of Fine Arts?',
          options: ['Fernando Amorsolo', 'Juan Luna', 'Félix Resurrección Hidalgo', 'Benedicto Cabrera'],
          correctIndex: 1,
          explanation: 'Juan Luna won the first gold medal at the 1884 Madrid Exposition for Spoliarium.',
        },
        {
          id: 'mq_6',
          question: 'What is the capital city of Australia?',
          options: ['Sydney', 'Melbourne', 'Canberra', 'Perth'],
          correctIndex: 2,
          explanation: 'Canberra was chosen as Australia’s compromise capital in 1908.',
        },
        {
          id: 'mq_7',
          question: 'Which chemical element has the symbol "K" on the periodic table?',
          options: ['Krypton', 'Potassium', 'Calcium', 'Cobalt'],
          correctIndex: 1,
          explanation: 'K comes from Kalium, the Neo-Latin name for potassium.',
        },
        {
          id: 'mq_8',
          question: 'In a standard deck of 52 playing cards, how many cards belong to each suit?',
          options: ['10', '12', '13', '14'],
          correctIndex: 2,
          explanation: 'Ace through 10 plus Jack, Queen, and King equals 13 cards per suit.',
        },
        {
          id: 'mq_9',
          question: 'Which strait separates the island of Leyte from Samar in the Eastern Visayas?',
          options: ['San Juanico Strait', 'Surigao Strait', 'Tañon Strait', 'Mindoro Strait'],
          correctIndex: 0,
          explanation: 'The iconic San Juanico Bridge spans across San Juanico Strait.',
        },
        {
          id: 'mq_10',
          question: 'Which author wrote the classic dystopian novel "1984"?',
          options: ['Aldous Huxley', 'Ray Bradbury', 'George Orwell', 'H.G. Wells'],
          correctIndex: 2,
          explanation: 'George Orwell (Eric Arthur Blair) published 1984 in 1949.',
        },
        {
          id: 'mq_11',
          question: 'What is the smallest bone in the human body?',
          options: ['Stapes (in the middle ear)', 'Patella', 'Hyoid', 'Coccyx'],
          correctIndex: 0,
          explanation: 'The stapes (stirrup bone) in the middle ear measures around 2.5 to 3 mm.',
        },
        {
          id: 'mq_12',
          question: 'Which Treaty in 1898 formally ended the Spanish-American War and ceded the Philippines to the United States?',
          options: ['Treaty of Versailles', 'Treaty of Paris', 'Treaty of Ghent', 'Treaty of Tordesillas'],
          correctIndex: 1,
          explanation: 'The Treaty of Paris was signed on December 10, 1898.',
        },
        {
          id: 'mq_13',
          question: 'Which composer wrote the famous "Moonlight Sonata" (Piano Sonata No. 14)?',
          options: ['Wolfgang Amadeus Mozart', 'Frédéric Chopin', 'Ludwig van Beethoven', 'Johann Sebastian Bach'],
          correctIndex: 2,
          explanation: 'Beethoven completed Piano Sonata No. 14 in C-sharp minor in 1801.',
        },
        {
          id: 'mq_14',
          question: 'In physics, what particle mediates the electromagnetic force?',
          options: ['Gluon', 'Photon', 'Boson W', 'Neutrino'],
          correctIndex: 1,
          explanation: 'Photons are the massless gauge bosons that mediate electromagnetism.',
        },
        {
          id: 'mq_15',
          question: 'What was the name of the first Filipino satellite launched into space in 2016?',
          options: ['Maya-1', 'Agila-2', 'Diwata-1', 'Tala-1'],
          correctIndex: 2,
          explanation: 'Diwata-1 (PHL-Microsat-1) was deployed from the International Space Station in April 2016.',
        },
      ],
    },
  },
  {
    id: 'builtin_floor_ultimate',
    title: 'The Floor: 26-Category Mega Showdown',
    description:
      'Head-to-head rapid-fire picture duel across 26 categories (1,068 total pictures)—featuring 960 real photographs, 56 World Flags, and 52 Brand Emblems including Philippine Politics, OPM & P-Pop, Celebrities, World Travel, Anime, K-Pop & K-Drama, Video Games & Consoles, and Philippine Agriculture.',
    mode: 'the_floor',
    createdAt: '2026-01-18T08:00:00.000Z',
    updatedAt: '2026-01-18T08:00:00.000Z',
    isBuiltIn: true,
    theFloor: {
      settings: {
        startingClockSec: 45,
        passPenaltySec: 3,
        duelWinPrize: 5000,
      },
      categories: FLOOR_PRESET_CATEGORIES,
    },
  },
  {
    id: 'builtin_bingo_standard',
    title: 'Standard Bingo',
    description:
      'Classic 75-ball 5×5 B-I-N-G-O with 3D roulette, custom round patterns (Single Line, 4 Corners, Blackout), unique shareable card codes, and false-claim penalty.',
    mode: 'bingo',
    createdAt: '2026-01-19T08:00:00.000Z',
    updatedAt: '2026-01-19T08:00:00.000Z',
    isBuiltIn: true,
    bingo: {
      settings: {
        variant: 'standard',
        autoDrawSec: 0,
        rounds: [
          { roundNumber: 1, pattern: 'any_line', prize: 2000 },
          { roundNumber: 2, pattern: 'four_corners', prize: 3000 },
          { roundNumber: 3, pattern: 'blackout', prize: 5000 },
        ],
      },
    },
  },
  {
    id: 'builtin_bingo_speed30',
    title: 'Speed 30 Sprint Bingo',
    description:
      'High-speed 3×3 party Bingo using balls 1–30. Quick rounds across Single Line, Plus (+), Letter X, and Sprint Blackout.',
    mode: 'bingo',
    createdAt: '2026-01-19T08:05:00.000Z',
    updatedAt: '2026-01-19T08:05:00.000Z',
    isBuiltIn: true,
    bingo: {
      settings: {
        variant: 'speed_30',
        autoDrawSec: 5,
        rounds: [
          { roundNumber: 1, pattern: 'any_line', prize: 1500 },
          { roundNumber: 2, pattern: 'plus_pattern', prize: 2500 },
          { roundNumber: 3, pattern: 'x_pattern', prize: 3500 },
          { roundNumber: 4, pattern: 'blackout', prize: 5000 },
        ],
      },
    },
  },
  {
    id: 'builtin_bingo_lucky90',
    title: 'Lucky 90 Grand Hall Bingo',
    description:
      'Expanded 90-ball championship hall edition with high-stakes patterns including Single Line, Picture Frame, and Grand Blackout.',
    mode: 'bingo',
    createdAt: '2026-01-19T08:10:00.000Z',
    updatedAt: '2026-01-19T08:10:00.000Z',
    isBuiltIn: true,
    bingo: {
      settings: {
        variant: 'lucky_90',
        autoDrawSec: 0,
        rounds: [
          { roundNumber: 1, pattern: 'any_line', prize: 2500 },
          { roundNumber: 2, pattern: 'outer_frame', prize: 4000 },
          { roundNumber: 3, pattern: 'blackout', prize: 8000 },
        ],
      },
    },
  },
  {
    id: 'builtin_bingo_golden',
    title: 'Golden Ball Jackpot Bingo',
    description:
      '75-ball Bingo where secret Golden Bonus Balls drop from the 3D cage—win with a Golden Ball in your completed pattern to double (2×) the round ₱ prize!',
    mode: 'bingo',
    createdAt: '2026-01-19T08:15:00.000Z',
    updatedAt: '2026-01-19T08:15:00.000Z',
    isBuiltIn: true,
    bingo: {
      settings: {
        variant: 'golden_jackpot',
        autoDrawSec: 0,
        rounds: [
          { roundNumber: 1, pattern: 'any_line', prize: 2500 },
          { roundNumber: 2, pattern: 'two_lines', prize: 4000 },
          { roundNumber: 3, pattern: 'outer_frame', prize: 6000 },
        ],
      },
    },
  },
  {
    id: 'builtin_dond_original',
    title: 'Original Classic Deal or No Deal',
    description:
      'Pick 1 of 26 gold briefcases up to ₱2,000,000, knock out rival cases across timed rounds with suspenseful reveals, and face ringing Banker offers.',
    mode: 'deal_or_no_deal',
    createdAt: '2026-01-20T08:00:00.000Z',
    updatedAt: '2026-01-20T08:00:00.000Z',
    isBuiltIn: true,
    dealOrNoDeal: {
      settings: {
        variant: 'original',
        caseValues: [...STANDARD_DOND_CASE_VALUES],
        roundQuotas: [...DEFAULT_DOND_ROUND_QUOTAS],
        voteTimerSec: 15,
        tieBreaker: 'no_deal',
        sideBetEnabled: false,
        sideBetMultiplier: 1.5,
      },
    },
  },
  {
    id: 'builtin_dond_syndicate',
    title: 'The "Syndicate" (Co-Op Team Mode)',
    description:
      'Co-op group game for 4–12 players! Vote on a shared Lucky Case, rotate case pickers, cast secret 15s DEAL/NO DEAL votes, and wager optional Side-Bets.',
    mode: 'deal_or_no_deal',
    createdAt: '2026-01-20T08:05:00.000Z',
    updatedAt: '2026-01-20T08:05:00.000Z',
    isBuiltIn: true,
    dealOrNoDeal: {
      settings: {
        variant: 'syndicate',
        caseValues: [...STANDARD_DOND_CASE_VALUES],
        roundQuotas: [...DEFAULT_DOND_ROUND_QUOTAS],
        voteTimerSec: 15,
        tieBreaker: 'no_deal',
        sideBetEnabled: true,
        sideBetMultiplier: 1.5,
      },
    },
  },
  {
    id: 'builtin_dond_battle',
    title: 'Briefcase Battle (Head-to-Head)',
    description:
      'Simultaneous mode for 2–8 players! Claim a secret personal case, open board cases together, receive private Banker offers, and watch cash-out cases open publicly!',
    mode: 'deal_or_no_deal',
    createdAt: '2026-01-20T08:10:00.000Z',
    updatedAt: '2026-01-20T08:10:00.000Z',
    isBuiltIn: true,
    dealOrNoDeal: {
      settings: {
        variant: 'briefcase_battle',
        caseValues: [...STANDARD_DOND_CASE_VALUES],
        roundQuotas: [5, 4, 4, 3, 2, 1, 1],
        voteTimerSec: 15,
        tieBreaker: 'no_deal',
        sideBetEnabled: false,
        sideBetMultiplier: 1.5,
      },
    },
  },
  {
    id: 'builtin_smarter_5th_grader',
    title: 'Are You Smarter Than a 5th Grader? Classroom Challenge',
    description:
      'Grade-by-grade sudden-death trivia across Grades 1–5 (4-category voting per question) plus a 6th Grade 500-pt Final Round! Celebrate grade survivors and use 1 private Cheat lifeline.',
    mode: 'smarter_5th_grader',
    createdAt: '2026-01-21T08:00:00.000Z',
    updatedAt: '2026-01-21T08:00:00.000Z',
    isBuiltIn: true,
    smarter5th: {
      settings: {
        pack: 'classroom',
        answerTimerSec: 20,
        finalTimerSec: 25,
      },
      customQuestions: [],
    },
  },
  {
    id: 'builtin_smarter_agriculture',
    title: 'Are You Smarter Than a 5th Grader? Agriculture Challenge',
    description:
      '180 farming & agronomy questions across 10 Agriculture categories—scaling from Very Easy Grade 1 farm basics to Extreme Grade 6 soil, crop, and biotechnology mastery.',
    mode: 'smarter_5th_grader',
    createdAt: '2026-01-21T08:05:00.000Z',
    updatedAt: '2026-01-21T08:05:00.000Z',
    isBuiltIn: true,
    smarter5th: {
      settings: {
        pack: 'agriculture',
        answerTimerSec: 22,
        finalTimerSec: 28,
      },
      customQuestions: [],
    },
  },
  {
    id: 'builtin_smarter_philippines',
    title: 'Are You Smarter Than a 5th Grader? Philippines Challenge',
    description:
      '180 Filipino heritage questions across 10 Philippine categories—scaling from Very Easy Grade 1 symbols & food to Extreme Grade 6 history, treaties, law, and endemic wildlife.',
    mode: 'smarter_5th_grader',
    createdAt: '2026-01-21T08:10:00.000Z',
    updatedAt: '2026-01-21T08:10:00.000Z',
    isBuiltIn: true,
    smarter5th: {
      settings: {
        pack: 'philippines',
        answerTimerSec: 22,
        finalTimerSec: 28,
      },
      customQuestions: [],
    },
  },
  {
    id: 'builtin_mafia_noir',
    title: 'Midnight Syndicate: Mafia Noir',
    description:
      'Classic social deduction with AI Voice Moderator! Secretly deal Mafia, Doctor, Detective, Vigilante, and Jester roles for 5 to 20+ players over live Night & Day voting rounds.',
    mode: 'mafia_werewolf',
    createdAt: '2026-01-22T08:00:00.000Z',
    updatedAt: '2026-01-22T08:00:00.000Z',
    isBuiltIn: true,
    mafiaWerewolf: {
      settings: {
        ...DEFAULT_MAFIA_SETTINGS,
        theme: 'mafia',
      },
    },
  },
  {
    id: 'builtin_werewolf_village',
    title: 'Full Moon Over Ravenbrook: Werewolf',
    description:
      'Moonlit village deduction with AI Voice Narration! Wake Werewolves, Bodyguard, Seer, Hunter, and Tanner under the full moon and unmask the pack during Day Town Hall.',
    mode: 'mafia_werewolf',
    createdAt: '2026-01-22T08:05:00.000Z',
    updatedAt: '2026-01-22T08:05:00.000Z',
    isBuiltIn: true,
    mafiaWerewolf: {
      settings: {
        ...DEFAULT_MAFIA_SETTINGS,
        theme: 'werewolf',
      },
    },
  },
  {
    id: 'builtin_scattergories_classic',
    title: 'Scattergories: Classic Mix',
    description:
      'Roll the 20-sided letter die and race the clock across 12 timeless categories! Auto-cancels duplicates, triggers live 10s challenge votes, and awards Alliteration Bonuses.',
    mode: 'scattergories',
    createdAt: '2026-01-25T08:00:00.000Z',
    updatedAt: '2026-01-25T08:00:00.000Z',
    isBuiltIn: true,
    scattergories: {
      settings: {
        ...DEFAULT_SCATTERGORIES_SETTINGS,
        categoryPack: 'classic_mix',
      },
    },
  },
  {
    id: 'builtin_scattergories_pop',
    title: 'Scattergories: Pop Culture & Fun',
    description:
      'Fast-paced party edition featuring movies, songs, internet slang, red flags, street foods, and binge-worthy shows for 2 to 20+ players.',
    mode: 'scattergories',
    createdAt: '2026-01-25T08:05:00.000Z',
    updatedAt: '2026-01-25T08:05:00.000Z',
    isBuiltIn: true,
    scattergories: {
      settings: {
        ...DEFAULT_SCATTERGORIES_SETTINGS,
        categoryPack: 'pop_culture',
        questionTimerSec: 15,
        timerDurationSec: 15,
      },
    },
  },
  {
    id: 'builtin_scattergories_family',
    title: 'Scattergories: All-Ages Family',
    description:
      'Clean, laugh-out-loud word prompts perfect for family game nights, kids, classrooms, and mixed-age gatherings.',
    mode: 'scattergories',
    createdAt: '2026-01-25T08:10:00.000Z',
    updatedAt: '2026-01-25T08:10:00.000Z',
    isBuiltIn: true,
    scattergories: {
      settings: {
        ...DEFAULT_SCATTERGORIES_SETTINGS,
        categoryPack: 'all_ages_family',
        categoriesPerRound: 10,
        questionTimerSec: 20,
        timerDurationSec: 20,
      },
    },
  },
  {
    id: 'builtin_scattergories_philippines',
    title: 'Scattergories: Philippines',
    description:
      '40 uniquely Pinoy categories covering provinces, ulam, street foods, kakanin, festivals, OPM, heroes, sari-sari stores, and everyday Filipino life.',
    mode: 'scattergories',
    createdAt: '2026-01-26T08:00:00.000Z',
    updatedAt: '2026-01-26T08:00:00.000Z',
    isBuiltIn: true,
    scattergories: {
      settings: {
        ...DEFAULT_SCATTERGORIES_SETTINGS,
        categoryPack: 'philippines',
        categoriesPerRound: 12,
        questionTimerSec: 20,
        timerDurationSec: 20,
      },
    },
  },
  {
    id: 'builtin_scattergories_ph_agriculture',
    title: 'Scattergories: Philippine Agriculture',
    description:
      '40 specialized Philippine agriculture categories covering palay, corn, high-value crops, fruits, livestock, aquaculture, pests, tools, soils, and PH agri institutes.',
    mode: 'scattergories',
    createdAt: '2026-01-26T08:05:00.000Z',
    updatedAt: '2026-01-26T08:05:00.000Z',
    isBuiltIn: true,
    scattergories: {
      settings: {
        ...DEFAULT_SCATTERGORIES_SETTINGS,
        categoryPack: 'philippine_agriculture',
        categoriesPerRound: 12,
        questionTimerSec: 25,
        timerDurationSec: 25,
      },
    },
  },
  ...EXTRA_BUILTIN_GAMES,
];

function ensureDbFile(): DatabaseSchema {
  if (!fs.existsSync(DATA_DIR)) {
    fs.mkdirSync(DATA_DIR, { recursive: true });
  }
  if (!fs.existsSync(DB_FILE)) {
    const initial: DatabaseSchema = {
      games: BUILTIN_GAMES,
      history: [],
    };
    fs.writeFileSync(DB_FILE, JSON.stringify(initial, null, 2), 'utf8');
    return initial;
  }
  try {
    const raw = fs.readFileSync(DB_FILE, 'utf8');
    const parsed = JSON.parse(raw) as DatabaseSchema;
    const existingIds = new Set((parsed.games || []).map((g) => g.id));
    const mergedGames = [...(parsed.games || [])];
    for (const b of BUILTIN_GAMES) {
      if (!existingIds.has(b.id)) {
        mergedGames.unshift(b);
      } else if (b.id === 'builtin_millionaire_classic') {
        const idx = mergedGames.findIndex((g) => g.id === b.id);
        if (idx !== -1 && mergedGames[idx].title === 'Philippine & World Millionaire Hot Seat') {
          mergedGames[idx] = { ...mergedGames[idx], title: b.title };
        }
      } else if (b.id === 'builtin_smarter_5th_grader') {
        const idx = mergedGames.findIndex((g) => g.id === b.id);
        if (idx !== -1) {
          mergedGames[idx] = {
            ...mergedGames[idx],
            description: b.description,
            smarter5th: {
              settings: {
                pack: 'classroom',
                answerTimerSec: mergedGames[idx].smarter5th?.settings?.answerTimerSec || 20,
                finalTimerSec: mergedGames[idx].smarter5th?.settings?.finalTimerSec || 25,
              },
              customQuestions: mergedGames[idx].smarter5th?.customQuestions || [],
            },
          };
        }
      } else if (b.id === 'builtin_floor_ultimate') {
        const idx = mergedGames.findIndex((g) => g.id === b.id);
        if (idx !== -1 && mergedGames[idx].theFloor) {
          const existingCats = mergedGames[idx].theFloor!.categories || [];
          const presetIds = new Set(FLOOR_PRESET_CATEGORIES.map((c) => c.id));
          const customCats = existingCats.filter(
            (c) =>
              !presetIds.has(c.id) &&
              !c.id.startsWith('preset_floor_') &&
              !c.id.startsWith('fl_cat_')
          );
          mergedGames[idx] = {
            ...mergedGames[idx],
            title:
              mergedGames[idx].title === 'The Floor: 12-Category Arena Showdown' ||
              mergedGames[idx].title === 'The Floor: 18-Category Mega Showdown'
                ? b.title
                : mergedGames[idx].title,
            description: b.description,
            theFloor: {
              ...mergedGames[idx].theFloor!,
              categories: [...FLOOR_PRESET_CATEGORIES, ...customCats],
            },
          };
        }
      } else if (b.id === 'builtin_floor_pop_pinoy') {
        const idx = mergedGames.findIndex((g) => g.id === b.id);
        if (idx !== -1 && mergedGames[idx].theFloor) {
          mergedGames[idx] = {
            ...mergedGames[idx],
            title: b.title,
            description: b.description,
            theFloor: {
              ...mergedGames[idx].theFloor!,
              categories: [...FLOOR_POP_PINOY_PRESET_CATEGORIES],
            },
          };
        }
      }
    }
    const migrated: DatabaseSchema = {
      games: mergedGames,
      history: Array.isArray(parsed.history) ? parsed.history : [],
    };
    fs.writeFileSync(DB_FILE, JSON.stringify(migrated, null, 2), 'utf8');
    return migrated;
  } catch {
    return { games: BUILTIN_GAMES, history: [] };
  }
}

let dbCache: DatabaseSchema = ensureDbFile();

function saveDb() {
  if (!fs.existsSync(DATA_DIR)) {
    fs.mkdirSync(DATA_DIR, { recursive: true });
  }
  fs.writeFileSync(DB_FILE, JSON.stringify(dbCache, null, 2), 'utf8');
}

export function sanitizeGameForClient(game: StoredGameTemplate): GameTemplate {
  const { lockPin, ...rest } = game;
  return {
    ...rest,
    hasLockPin: Boolean(lockPin && lockPin.length > 0),
  };
}

export function listGames(): GameTemplate[] {
  return dbCache.games.map(sanitizeGameForClient);
}

export function getStoredGameById(id: string): StoredGameTemplate | undefined {
  return dbCache.games.find((g) => g.id === id);
}

export function verifyGameLockPin(id: string, providedPin?: string): boolean {
  const game = getStoredGameById(id);
  if (!game) return false;
  if (!game.lockPin) return true;
  const clean = (providedPin || '').trim();
  return clean === game.lockPin || clean === getAdminPincode();
}

export function createGame(payload: Omit<StoredGameTemplate, 'id' | 'createdAt' | 'updatedAt'>): StoredGameTemplate {
  const now = new Date().toISOString();
  const created: StoredGameTemplate = {
    ...payload,
    id: `game_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 6)}`,
    isBuiltIn: false,
    createdAt: now,
    updatedAt: now,
    lockPin: payload.lockPin && /^\d{4}$/.test(payload.lockPin) ? payload.lockPin : undefined,
  };
  dbCache.games.unshift(created);
  saveDb();
  return created;
}

export function updateGame(
  id: string,
  updates: Partial<StoredGameTemplate> & { removeLockPin?: boolean }
): StoredGameTemplate | null {
  const idx = dbCache.games.findIndex((g) => g.id === id);
  if (idx === -1) return null;
  const existing = dbCache.games[idx];
  const { removeLockPin, lockPin, ...rest } = updates;
  let nextLockPin = existing.lockPin;
  if (removeLockPin) {
    nextLockPin = undefined;
  } else if (typeof lockPin === 'string') {
    if (lockPin.trim() === '') {
      nextLockPin = undefined;
    } else if (/^\d{4}$/.test(lockPin.trim())) {
      nextLockPin = lockPin.trim();
    }
  }

  const updated: StoredGameTemplate = {
    ...existing,
    ...rest,
    id: existing.id,
    createdAt: existing.createdAt,
    updatedAt: new Date().toISOString(),
    lockPin: nextLockPin,
  };
  dbCache.games[idx] = updated;
  saveDb();
  return updated;
}

export function deleteGame(id: string): boolean {
  const game = getStoredGameById(id);
  if (!game || game.isBuiltIn) return false;
  dbCache.games = dbCache.games.filter((g) => g.id !== id);
  saveDb();
  return true;
}

export function duplicateGame(id: string): StoredGameTemplate | null {
  const source = getStoredGameById(id);
  if (!source) return null;
  const { id: _oldId, lockPin: _oldPin, isBuiltIn: _bi, createdAt: _c, updatedAt: _u, ...cloneable } = source;
  return createGame({
    ...JSON.parse(JSON.stringify(cloneable)),
    title: `${source.title} (Copy)`,
  });
}

export function listHistory(): MatchHistoryRecord[] {
  return [...dbCache.history].sort(
    (a, b) => new Date(b.completedAt).getTime() - new Date(a.completedAt).getTime()
  );
}

export function appendHistory(record: MatchHistoryRecord) {
  dbCache.history.unshift(record);
  saveDb();
}

export function clearHistory() {
  dbCache.history = [];
  saveDb();
}
