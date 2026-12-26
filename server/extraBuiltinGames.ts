import type { StoredGameTemplate } from './store.ts';
import { FLOOR_POP_PINOY_PRESET_CATEGORIES } from '../src/data/floorPresets.ts';

const MILLIONAIRE_LADDER = [
  1000, 2000, 3000, 5000, 10000, 20000, 35000, 50000, 75000, 150000, 250000,
  400000, 600000, 800000, 1000000,
];

const DEFAULT_FEUD_SETTINGS = {
  faceOffTimerSec: 15,
  turnAnswerTimerSec: 10,
  stealTimerSec: 15,
  fastMoneyEnabled: true,
  fastMoneyTimer1Sec: 20,
  fastMoneyTimer2Sec: 25,
  fastMoneyTargetScore: 200,
  fastMoneyBonusAmount: 10000,
};

const DEFAULT_JEOPARDY_SETTINGS = {
  buzzerTimerSec: 12,
  answerTimerSec: 15,
  stealTimerSec: 8,
  maxStealsPerQuestion: 2,
  answersInQuestionFormat: true,
};

export const EXTRA_BUILTIN_GAMES: StoredGameTemplate[] = [
  // =========================================================================
  // JEOPARDY — 3 NEW 5×5 BOARDS (75 CLUES)
  // =========================================================================
  {
    id: 'builtin_jeopardy_pinoy_special',
    title: 'Philippines, Politics & OPM Jeopardy',
    description:
      'All-Pinoy 5-category Jeopardy board spanning Philippine History, PH Politics & Law, OPM Legends & P-Pop, PH Travel & Islands, and Pinoy Celebrities & Film.',
    mode: 'jeopardy',
    createdAt: '2026-01-26T08:00:00.000Z',
    updatedAt: '2026-01-26T08:00:00.000Z',
    isBuiltIn: true,
    jeopardy: {
      settings: { ...DEFAULT_JEOPARDY_SETTINGS },
      categories: [
        {
          id: 'cat_jp_ph_hist',
          title: 'Philippine History',
          clues: [
            { id: 'jp_phh_1', value: 200, questionType: 'identification', clue: 'Proclaimed on June 12, 1898 in Kawit, Cavite by Emilio Aguinaldo.', answer: 'What is Philippine Independence?' },
            { id: 'jp_phh_2', value: 400, questionType: 'multiple_choice', clue: 'Who founded the secret revolutionary society Katipunan (KKK) in 1892?', options: ['Andres Bonifacio', 'Jose Rizal', 'Apolinario Mabini', 'Marcelo H. del Pilar'], answer: 'Who is Andres Bonifacio?' },
            { id: 'jp_phh_3', value: 600, questionType: 'fill_in_the_blank', clue: 'Jose Rizal’s two landmark novels are "Noli Me Tangere" and "El ______."', answer: 'What is Filibusterismo?' },
            { id: 'jp_phh_4', value: 800, questionType: 'true_false', clue: 'True or False: The 1521 Battle of Mactan saw Lapulapu’s forces defeat Ferdinand Magellan.', options: ['True', 'False'], answer: 'True — Lapulapu defeated Magellan in Mactan.' },
            { id: 'jp_phh_5', value: 1000, questionType: 'identification', clue: 'This 1899 Bulacan charter established the First Philippine Republic in Asia.', answer: 'What is the Malolos Constitution?', isDailyDouble: true },
          ],
        },
        {
          id: 'cat_jp_ph_pol',
          title: 'PH Politics & Law',
          clues: [
            { id: 'jp_php_1', value: 200, questionType: 'identification', clue: 'The official residence and workplace of the President of the Philippines.', answer: 'What is Malacañang Palace?' },
            { id: 'jp_php_2', value: 400, questionType: 'multiple_choice', clue: 'How many elected senators serve simultaneously in the Philippine Senate?', options: ['12', '18', '24', '30'], answer: 'What is 24?' },
            { id: 'jp_php_3', value: 600, questionType: 'identification', clue: 'The independent constitutional commission tasked with auditing public government funds.', answer: 'What is the Commission on Audit (COA)?' },
            { id: 'jp_php_4', value: 800, questionType: 'fill_in_the_blank', clue: 'Under the 1987 Constitution, impeachment cases are initiated by the House and tried by the ______.', answer: 'What is the Senate?' },
            { id: 'jp_php_5', value: 1000, questionType: 'identification', clue: 'This Supreme Court legal remedy protects the constitutional right to a balanced and healthful ecology.', answer: 'What is the Writ of Kalikasan?' },
          ],
        },
        {
          id: 'cat_jp_opm',
          title: 'OPM Legends & P-Pop',
          clues: [
            { id: 'jp_opm_1', value: 200, questionType: 'identification', clue: 'The legendary 90s Pinoy rock band behind "Ang Huling El Bimbo" and "With a Smile".', answer: 'Who are the Eraserheads?' },
            { id: 'jp_opm_2', value: 400, questionType: 'multiple_choice', clue: 'Which P-Pop boy group broke global charts with "GENTO" and "MAPA"?', options: ['SB19', 'BGYO', 'ALAMAT', 'HORI7ON'], answer: 'Who is SB19?' },
            { id: 'jp_opm_3', value: 600, questionType: 'identification', clue: 'This Nation’s Girl Group swept Philippine charts with "Pantropiko" and "Salamin, Salamin".', answer: 'Who is BINI?' },
            { id: 'jp_opm_4', value: 800, questionType: 'identification', clue: 'National Artist for Music who composed "Kay Ganda ng Ating Musika" and "Da Coconut Nut".', answer: 'Who is Ryan Cayabyab?' },
            { id: 'jp_opm_5', value: 1000, questionType: 'true_false', clue: 'True or False: National Artist Levi Celerio earned a Guinness World Record for making music using a leaf.', options: ['True', 'False'], answer: 'True — Levi Celerio wrote over 4,000 songs and played the leaf.', isDailyDouble: true },
          ],
        },
        {
          id: 'cat_jp_ph_travel',
          title: 'PH Travel & Islands',
          clues: [
            { id: 'jp_pht_1', value: 200, questionType: 'identification', clue: 'The world-famous white-sand island in Aklan province.', answer: 'What is Boracay?' },
            { id: 'jp_pht_2', value: 400, questionType: 'multiple_choice', clue: 'Which island in Surigao del Norte is called the "Surfing Capital of the Philippines"?', options: ['Siargao', 'Bohol', 'Camiguin', 'Siquijor'], answer: 'What is Siargao?' },
            { id: 'jp_pht_3', value: 600, questionType: 'identification', clue: 'This Benguet peak is prized by hikers for its golden sunrise over a "sea of clouds".', answer: 'What is Mount Pulag?' },
            { id: 'jp_pht_4', value: 800, questionType: 'identification', clue: 'The northernmost Philippine province famed for stone Ivatan houses and Honesty Coffee Shop.', answer: 'What is Batanes?' },
            { id: 'jp_pht_5', value: 1000, questionType: 'identification', clue: 'This Sulu Sea UNESCO World Heritage marine park is known for pristine coral walls and sharks.', answer: 'What is Tubbataha Reefs Natural Park?' },
          ],
        },
        {
          id: 'cat_jp_ph_celebs',
          title: 'Pinoy Celebs & Film',
          clues: [
            { id: 'jp_phc_1', value: 200, questionType: 'identification', clue: 'The eight-division world boxing champion affectionately nicknamed "Pacman".', answer: 'Who is Manny Pacquiao?' },
            { id: 'jp_phc_2', value: 400, questionType: 'multiple_choice', clue: 'Which Filipina won Miss Universe 2018 with her signature slow-motion lava walk?', options: ['Catriona Gray', 'Pia Wurtzbach', 'Megan Young', 'Gloria Diaz'], answer: 'Who is Catriona Gray?' },
            { id: 'jp_phc_3', value: 600, questionType: 'identification', clue: 'Filipino gymnast who captured two Olympic gold medals at the Paris 2024 Games.', answer: 'Who is Carlos Yulo?' },
            { id: 'jp_phc_4', value: 800, questionType: 'identification', clue: 'Filipina actress who won Best Actress at the 2016 Cannes Film Festival for "Ma’ Rosa".', answer: 'Who is Jaclyn Jose?' },
            { id: 'jp_phc_5', value: 1000, questionType: 'identification', clue: 'The National Artist who directed the 1975 classic "Maynila sa mga Kuko ng Liwanag".', answer: 'Who is Lino Brocka?' },
          ],
        },
      ],
    },
  },
  {
    id: 'builtin_jeopardy_otaku_pop',
    title: 'Anime, K-Pop & Celebrity Jeopardy',
    description:
      'High-energy pop culture Jeopardy board covering Shonen Anime, Studio Ghibli & Seinen, Hollywood Celebrities, K-Pop & K-Drama, and Video Games & Esports.',
    mode: 'jeopardy',
    createdAt: '2026-01-26T08:05:00.000Z',
    updatedAt: '2026-01-26T08:05:00.000Z',
    isBuiltIn: true,
    jeopardy: {
      settings: { ...DEFAULT_JEOPARDY_SETTINGS },
      categories: [
        {
          id: 'cat_jp_shonen',
          title: 'Shonen Anime',
          clues: [
            { id: 'jp_sho_1', value: 200, questionType: 'identification', clue: 'This straw-hat captain dreams of finding the One Piece and becoming Pirate King.', answer: 'Who is Monkey D. Luffy?' },
            { id: 'jp_sho_2', value: 400, questionType: 'multiple_choice', clue: 'What is Goku’s iconic blue energy beam signature move in "Dragon Ball"?', options: ['Kamehameha', 'Rasengan', 'Getsuga Tensho', 'Detroit Smash'], answer: 'What is the Kamehameha?' },
            { id: 'jp_sho_3', value: 600, questionType: 'identification', clue: 'The blindfolded strongest modern sorcerer and mentor in "Jujutsu Kaisen".', answer: 'Who is Satoru Gojo?' },
            { id: 'jp_sho_4', value: 800, questionType: 'fill_in_the_blank', clue: 'The three giant walls protecting humanity in "Attack on Titan" are Maria, Rose, and ______.', answer: 'What is Sina?' },
            { id: 'jp_sho_5', value: 1000, questionType: 'identification', clue: 'The six-category life energy power system featured in "Hunter x Hunter".', answer: 'What is Nen?', isDailyDouble: true },
          ],
        },
        {
          id: 'cat_jp_ghibli',
          title: 'Ghibli & Seinen',
          clues: [
            { id: 'jp_ghi_1', value: 200, questionType: 'identification', clue: 'This giant smiling forest spirit stands next to Satsuki and Mei at a rainy bus stop.', answer: 'Who is Totoro?' },
            { id: 'jp_ghi_2', value: 400, questionType: 'identification', clue: 'The 2001 Oscar-winning Studio Ghibli movie following Chihiro in a spirit bathhouse.', answer: 'What is Spirited Away?' },
            { id: 'jp_ghi_3', value: 600, questionType: 'multiple_choice', clue: 'Which anime studio animated "Demon Slayer: Kimetsu no Yaiba"?', options: ['ufotable', 'MAPPA', 'Madhouse', 'Toei Animation'], answer: 'What is ufotable?' },
            { id: 'jp_ghi_4', value: 800, questionType: 'identification', clue: 'The Makoto Shinkai animated hit about two teenagers mysteriously swapping bodies.', answer: 'What is Your Name (Kimi no Na wa)?' },
            { id: 'jp_ghi_5', value: 1000, questionType: 'identification', clue: 'This 1988 Katsuhiro Otomo cyberpunk masterpiece pioneered modern theatrical anime lighting.', answer: 'What is Akira?' },
          ],
        },
        {
          id: 'cat_jp_hw',
          title: 'Hollywood Celebs',
          clues: [
            { id: 'jp_hw_1', value: 200, questionType: 'identification', clue: 'Global pop superstar behind "Shake It Off", "Anti-Hero", and The Eras Tour.', answer: 'Who is Taylor Swift?' },
            { id: 'jp_hw_2', value: 400, questionType: 'multiple_choice', clue: 'Which actor portrayed Tony Stark / Iron Man across the Marvel Cinematic Universe?', options: ['Robert Downey Jr.', 'Chris Hemsworth', 'Brad Pitt', 'Mark Ruffalo'], answer: 'Who is Robert Downey Jr.?' },
            { id: 'jp_hw_3', value: 600, questionType: 'identification', clue: 'The Filipino-American superstar born Peter Gene Hernandez who sang "Uptown Funk".', answer: 'Who is Bruno Mars?' },
            { id: 'jp_hw_4', value: 800, questionType: 'identification', clue: 'The filmmaker who swept the 96th Academy Awards with "Oppenheimer".', answer: 'Who is Christopher Nolan?' },
            { id: 'jp_hw_5', value: 1000, questionType: 'identification', clue: 'This Filipino-American songwriter of "Let It Go" is the youngest person to achieve EGOT status.', answer: 'Who is Robert Lopez?' },
          ],
        },
        {
          id: 'cat_jp_kpop',
          title: 'K-Pop & K-Drama',
          clues: [
            { id: 'jp_kp_1', value: 200, questionType: 'identification', clue: 'Seven-member global K-Pop supergroup behind "Dynamite" and the fandom ARMY.', answer: 'Who is BTS?' },
            { id: 'jp_kp_2', value: 400, questionType: 'identification', clue: 'This global Netflix survival thriller opened with a deadly game of Red Light, Green Light.', answer: 'What is Squid Game?' },
            { id: 'jp_kp_3', value: 600, questionType: 'multiple_choice', clue: 'In K-Pop groups, what Korean term refers to the youngest member?', options: ['Maknae', 'Sunbae', 'Aegyo', 'Daesang'], answer: 'What is Maknae?' },
            { id: 'jp_kp_4', value: 800, questionType: 'identification', clue: 'Romantic hit K-Drama where a South Korean heiress accidentally paraglides into North Korea.', answer: 'What is Crash Landing on You?' },
            { id: 'jp_kp_5', value: 1000, questionType: 'identification', clue: 'The nostalgic 1988 Ssangmun-dong neighborhood friendship drama beloved across Asia.', answer: 'What is Reply 1988?' },
          ],
        },
        {
          id: 'cat_jp_gaming',
          title: 'Games & Esports',
          clues: [
            { id: 'jp_gm_1', value: 200, questionType: 'identification', clue: 'Best-selling blocky sandbox game featuring Creepers, Endermen, and crafting tables.', answer: 'What is Minecraft?' },
            { id: 'jp_gm_2', value: 400, questionType: 'identification', clue: 'The 5v5 mobile MOBA that dominates Philippine esports arenas.', answer: 'What is Mobile Legends: Bang Bang?' },
            { id: 'jp_gm_3', value: 600, questionType: 'multiple_choice', clue: 'Which legendary South Korean League of Legends player is known as the "Unkillable Demon King"?', options: ['Faker', 'Chovy', 'Uzi', 'Caps'], answer: 'Who is Faker?' },
            { id: 'jp_gm_4', value: 800, questionType: 'identification', clue: 'FromSoftware’s 2022 Game of the Year open-world RPG co-created with George R.R. Martin.', answer: 'What is Elden Ring?', isDailyDouble: true },
            { id: 'jp_gm_5', value: 1000, questionType: 'identification', clue: 'The fantasy continent where Travelers search for their lost twin in "Genshin Impact".', answer: 'What is Teyvat?' },
          ],
        },
      ],
    },
  },
  {
    id: 'builtin_jeopardy_world_travel',
    title: 'World Travel, Food & Agri Jeopardy',
    description:
      'Passport-ready Jeopardy board featuring World Capitals, Wonders & Landmarks, Global Street Food, Airlines & Currencies, and Philippine Agriculture.',
    mode: 'jeopardy',
    createdAt: '2026-01-26T08:10:00.000Z',
    updatedAt: '2026-01-26T08:10:00.000Z',
    isBuiltIn: true,
    jeopardy: {
      settings: { ...DEFAULT_JEOPARDY_SETTINGS },
      categories: [
        {
          id: 'cat_jp_capitals',
          title: 'World Capitals',
          clues: [
            { id: 'jp_cap_1', value: 200, questionType: 'identification', clue: 'The bustling neon capital city of Japan.', answer: 'What is Tokyo?' },
            { id: 'jp_cap_2', value: 400, questionType: 'multiple_choice', clue: 'Which city serves as the official capital of Australia?', options: ['Canberra', 'Sydney', 'Melbourne', 'Perth'], answer: 'What is Canberra?' },
            { id: 'jp_cap_3', value: 600, questionType: 'identification', clue: 'The Danube River capital formed by uniting historic Buda and Pest in 1873.', answer: 'What is Budapest?' },
            { id: 'jp_cap_4', value: 800, questionType: 'identification', clue: 'This city is the official capital of Switzerland, not Zurich or Geneva.', answer: 'What is Bern?' },
            { id: 'jp_cap_5', value: 1000, questionType: 'identification', clue: 'The southernmost sovereign national capital city on Earth.', answer: 'What is Wellington, New Zealand?' },
          ],
        },
        {
          id: 'cat_jp_wonders',
          title: 'Wonders & Landmarks',
          clues: [
            { id: 'jp_won_1', value: 200, questionType: 'identification', clue: 'White marble mausoleum built in Agra, India by Emperor Shah Jahan.', answer: 'What is the Taj Mahal?' },
            { id: 'jp_won_2', value: 400, questionType: 'identification', clue: 'Ancient Inca citadel perched high in the Andes Mountains of Peru.', answer: 'What is Machu Picchu?' },
            { id: 'jp_won_3', value: 600, questionType: 'identification', clue: 'Rose-red ancient city carved directly into sandstone cliffs in Jordan.', answer: 'What is Petra?', isDailyDouble: true },
            { id: 'jp_won_4', value: 800, questionType: 'identification', clue: 'Massive Hindu-Buddhist temple complex in Siem Reap, Cambodia.', answer: 'What is Angkor Wat?' },
            { id: 'jp_won_5', value: 1000, questionType: 'identification', clue: 'Antoni Gaudí’s soaring Barcelona basilica under construction since 1882.', answer: 'What is Sagrada Família?' },
          ],
        },
        {
          id: 'cat_jp_food',
          title: 'Global Street Food',
          clues: [
            { id: 'jp_fd_1', value: 200, questionType: 'identification', clue: 'Classic Vietnamese noodle soup served with aromatic broth, rice noodles, and herbs.', answer: 'What is Pho?' },
            { id: 'jp_fd_2', value: 400, questionType: 'multiple_choice', clue: 'Which country is famous for Pad Thai and Tom Yum Goong?', options: ['Thailand', 'Malaysia', 'Vietnam', 'Indonesia'], answer: 'What is Thailand?' },
            { id: 'jp_fd_3', value: 600, questionType: 'identification', clue: 'Spanish saffron rice dish cooked in a wide shallow pan originating from Valencia.', answer: 'What is Paella?' },
            { id: 'jp_fd_4', value: 800, questionType: 'identification', clue: 'Popular Japanese savory batter balls filled with diced octopus.', answer: 'What is Takoyaki?' },
            { id: 'jp_fd_5', value: 1000, questionType: 'identification', clue: 'Peruvian raw fish dish cured in bright citrus juice, chili, and red onion.', answer: 'What is Ceviche?' },
          ],
        },
        {
          id: 'cat_jp_air',
          title: 'Airports & Money',
          clues: [
            { id: 'jp_air_1', value: 200, questionType: 'identification', clue: 'Three-letter IATA code for Ninoy Aquino International Airport in Manila.', answer: 'What is MNL?' },
            { id: 'jp_air_2', value: 400, questionType: 'identification', clue: 'The shared currency used by France, Germany, Spain, and Italy.', answer: 'What is the Euro?' },
            { id: 'jp_air_3', value: 600, questionType: 'multiple_choice', clue: 'Which Asian airport uses the famous 3-letter IATA code SIN?', options: ['Singapore Changi', 'Seoul Incheon', 'Sydney Kingsford', 'Shenzhen Bao’an'], answer: 'What is Singapore Changi?' },
            { id: 'jp_air_4', value: 800, questionType: 'identification', clue: 'Border-free travel area spanning 29 European nations without routine passport checks.', answer: 'What is the Schengen Area?' },
            { id: 'jp_air_5', value: 1000, questionType: 'identification', clue: 'The official currency of Vietnam (code: VND).', answer: 'What is the Vietnamese Dong?' },
          ],
        },
        {
          id: 'cat_jp_ph_agri',
          title: 'PH Agriculture',
          clues: [
            { id: 'jp_ag_1', value: 200, questionType: 'identification', clue: 'The Central Luzon province nicknamed the "Rice Granary of the Philippines".', answer: 'What is Nueva Ecija?' },
            { id: 'jp_ag_2', value: 400, questionType: 'identification', clue: 'The Cordillera province famous as the "Salad Bowl of the Philippines".', answer: 'What is Benguet?' },
            { id: 'jp_ag_3', value: 600, questionType: 'identification', clue: 'The global rice research institute headquartered in Los Baños, Laguna.', answer: 'What is IRRI (International Rice Research Institute)?' },
            { id: 'jp_ag_4', value: 800, questionType: 'true_false', clue: 'True or False: Abaca is a native Philippine fiber stronger than hemp once famous as Manila rope.', options: ['True', 'False'], answer: 'True — The Philippines is the world’s top abaca exporter.', isDailyDouble: true },
            { id: 'jp_ag_5', value: 1000, questionType: 'identification', clue: 'The dried white coconut meat pressed to extract coconut oil for export.', answer: 'What is Copra?' },
          ],
        },
      ],
    },
  },

  // =========================================================================
  // FAMILY FEUD — 3 NEW 4-ROUND + FAST MONEY GAMES
  // =========================================================================
  {
    id: 'builtin_feud_pinoy_politics_opm',
    title: 'Pinoy Pride: OPM, Politics & Celebs Feud',
    description:
      'Crowd-pleasing survey showdown covering Filipino karaoke anthems, election-season moments, OPM artists, and local showbiz favorites plus Fast Money!',
    mode: 'family_feud',
    createdAt: '2026-01-26T08:15:00.000Z',
    updatedAt: '2026-01-26T08:15:00.000Z',
    isBuiltIn: true,
    familyFeud: {
      settings: {
        ...DEFAULT_FEUD_SETTINGS,
        defaultTeamAName: 'Team Sampaguita',
        defaultTeamBName: 'Team Narra',
      },
      rounds: [
        {
          id: 'ffp_r1',
          prompt: 'Name an OPM artist or band whose song ALWAYS gets sung at Pinoy karaoke.',
          multiplier: 1,
          answers: [
            { id: 'ffp_r1_1', text: 'Eraserheads', points: 32 },
            { id: 'ffp_r1_2', text: 'Regine Velasquez', points: 24 },
            { id: 'ffp_r1_3', text: 'Parokya ni Edgar', points: 17 },
            { id: 'ffp_r1_4', text: 'Sarah Geronimo', points: 12 },
            { id: 'ffp_r1_5', text: 'Aegis', points: 9 },
            { id: 'ffp_r1_6', text: 'Moira / Ben&Ben', points: 6 },
          ],
        },
        {
          id: 'ffp_r2',
          prompt: 'Name something you ALWAYS see during Philippine election campaign season.',
          multiplier: 1,
          answers: [
            { id: 'ffp_r2_1', text: 'Tarpaulins / Posters', points: 35 },
            { id: 'ffp_r2_2', text: 'Loud Campaign Jingles', points: 25 },
            { id: 'ffp_r2_3', text: 'Motorcades / Traffic', points: 16 },
            { id: 'ffp_r2_4', text: 'Free T-Shirts / Flyers', points: 11 },
            { id: 'ffp_r2_5', text: 'Handshake / Selfie Stops', points: 8 },
            { id: 'ffp_r2_6', text: 'Sample Ballots', points: 5 },
          ],
        },
        {
          id: 'ffp_r3',
          prompt: 'Name a classic Filipino Christmas tradition everyone looks forward to.',
          multiplier: 2,
          answers: [
            { id: 'ffp_r3_1', text: 'Noche Buena Feast', points: 34 },
            { id: 'ffp_r3_2', text: 'Simbang Gabi', points: 23 },
            { id: 'ffp_r3_3', text: 'Caroling / Jose Mari Chan', points: 18 },
            { id: 'ffp_r3_4', text: 'Aguinaldo / Gift Giving', points: 12 },
            { id: 'ffp_r3_5', text: 'Parol Decorations', points: 8 },
            { id: 'ffp_r3_6', text: 'Monito Monita', points: 5 },
          ],
        },
        {
          id: 'ffp_r4',
          prompt: 'Name something Filipino celebrities famously endorse in commercials.',
          multiplier: 3,
          answers: [
            { id: 'ffp_r4_1', text: 'Fast Food / Fried Chicken', points: 30 },
            { id: 'ffp_r4_2', text: 'Shampoo / Skincare', points: 24 },
            { id: 'ffp_r4_3', text: 'Instant Coffee / Milk', points: 17 },
            { id: 'ffp_r4_4', text: 'Sardines / Noodles', points: 12 },
            { id: 'ffp_r4_5', text: 'Telecom / Mobile App', points: 10 },
            { id: 'ffp_r4_6', text: 'Medicine / Vitamins', points: 7 },
          ],
        },
      ],
      fastMoneyPrompts: [
        { id: 'ffp_fm1', prompt: 'Name a city in Metro Manila.', topAnswers: [{ text: 'Quezon City', points: 35 }, { text: 'Manila', points: 28 }, { text: 'Makati', points: 18 }, { text: 'Taguig', points: 12 }, { text: 'Pasig', points: 7 }] },
        { id: 'ffp_fm2', prompt: 'Name a song by BINI or SB19.', topAnswers: [{ text: 'Pantropiko', points: 34 }, { text: 'GENTO', points: 28 }, { text: 'Salamin, Salamin', points: 19 }, { text: 'MAPA', points: 12 }, { text: 'Karera', points: 7 }] },
        { id: 'ffp_fm3', prompt: 'Name something found on a Philippine ballot.', topAnswers: [{ text: 'President', points: 40 }, { text: 'Senators', points: 25 }, { text: 'Mayor', points: 17 }, { text: 'Oval Circles', points: 11 }, { text: 'Party-List', points: 7 }] },
        { id: 'ffp_fm4', prompt: 'Name a popular Filipino street food.', topAnswers: [{ text: 'Fishball / Kikiam', points: 36 }, { text: 'Kwek-kwek', points: 26 }, { text: 'Isaw', points: 19 }, { text: 'Balut', points: 12 }, { text: 'Taho', points: 7 }] },
        { id: 'ffp_fm5', prompt: 'Name a color on the Philippine flag.', topAnswers: [{ text: 'Blue', points: 38 }, { text: 'Red', points: 30 }, { text: 'Yellow / Gold', points: 20 }, { text: 'White', points: 12 }] },
      ],
    },
  },
  {
    id: 'builtin_feud_anime_pop',
    title: 'Anime, K-Pop & Pop Culture Feud',
    description:
      'Fun party survey rounds about anime tropes, binge-watching habits, K-Pop fandom life, and gaming nights.',
    mode: 'family_feud',
    createdAt: '2026-01-26T08:20:00.000Z',
    updatedAt: '2026-01-26T08:20:00.000Z',
    isBuiltIn: true,
    familyFeud: {
      settings: {
        ...DEFAULT_FEUD_SETTINGS,
        defaultTeamAName: 'Team Otaku',
        defaultTeamBName: 'Team Idol',
      },
      rounds: [
        {
          id: 'ffa_r1',
          prompt: 'Name an anime series that almost EVERYONE has watched or heard of.',
          multiplier: 1,
          answers: [
            { id: 'ffa_r1_1', text: 'Naruto', points: 30 },
            { id: 'ffa_r1_2', text: 'One Piece', points: 26 },
            { id: 'ffa_r1_3', text: 'Dragon Ball', points: 18 },
            { id: 'ffa_r1_4', text: 'Pokémon', points: 12 },
            { id: 'ffa_r1_5', text: 'Demon Slayer', points: 8 },
            { id: 'ffa_r1_6', text: 'Attack on Titan', points: 6 },
          ],
        },
        {
          id: 'ffa_r2',
          prompt: 'Name something a K-Pop fan buys to support their favorite group.',
          multiplier: 1,
          answers: [
            { id: 'ffa_r2_1', text: 'Lightstick', points: 33 },
            { id: 'ffa_r2_2', text: 'Albums / CDs', points: 25 },
            { id: 'ffa_r2_3', text: 'Photocards', points: 18 },
            { id: 'ffa_r2_4', text: 'Concert Tickets', points: 12 },
            { id: 'ffa_r2_5', text: 'Hoodies / Merch', points: 8 },
            { id: 'ffa_r2_6', text: 'Posters / Keychains', points: 4 },
          ],
        },
        {
          id: 'ffa_r3',
          prompt: 'Name a classic cliché you ALWAYS see in a romantic K-Drama.',
          multiplier: 2,
          answers: [
            { id: 'ffa_r3_1', text: 'Umbrella in the Rain', points: 31 },
            { id: 'ffa_r3_2', text: 'Piggyback Ride', points: 23 },
            { id: 'ffa_r3_3', text: 'Rich CEO / Poor Lead', points: 19 },
            { id: 'ffa_r3_4', text: 'Amnesia / Hospital Scene', points: 11 },
            { id: 'ffa_r3_5', text: 'Wrist Grab / Slow-Mo Catch', points: 9 },
            { id: 'ffa_r3_6', text: 'Childhood Connection', points: 7 },
          ],
        },
        {
          id: 'ffa_r4',
          prompt: 'Name an excuse a gamer gives right after losing a match.',
          multiplier: 3,
          answers: [
            { id: 'ffa_r4_1', text: 'Lag / High Ping', points: 42 },
            { id: 'ffa_r4_2', text: 'Bad Teammates', points: 24 },
            { id: 'ffa_r4_3', text: 'Controller / Mouse Glitch', points: 13 },
            { id: 'ffa_r4_4', text: 'Enemy Was Cheating', points: 9 },
            { id: 'ffa_r4_5', text: 'Someone Distracted Me', points: 7 },
            { id: 'ffa_r4_6', text: 'Just Warming Up', points: 5 },
          ],
        },
      ],
      fastMoneyPrompts: [
        { id: 'ffa_fm1', prompt: 'Name a classic anime superpower.', topAnswers: [{ text: 'Flight', points: 32 }, { text: 'Fire / Energy Blast', points: 28 }, { text: 'Super Strength', points: 19 }, { text: 'Teleportation', points: 13 }, { text: 'Invisibility', points: 8 }] },
        { id: 'ffa_fm2', prompt: 'Name a snack people eat while binge-watching.', topAnswers: [{ text: 'Popcorn', points: 36 }, { text: 'Chips', points: 29 }, { text: 'Pizza', points: 16 }, { text: 'Instant Noodles / Ramen', points: 12 }, { text: 'Ice Cream', points: 7 }] },
        { id: 'ffa_fm3', prompt: 'Name a Japanese food featured often in anime.', topAnswers: [{ text: 'Ramen', points: 42 }, { text: 'Sushi', points: 24 }, { text: 'Onigiri (Rice Ball)', points: 16 }, { text: 'Takoyaki', points: 10 }, { text: 'Bento Box', points: 8 }] },
        { id: 'ffa_fm4', prompt: 'Name a video game console brand.', topAnswers: [{ text: 'PlayStation', points: 40 }, { text: 'Nintendo', points: 30 }, { text: 'Xbox', points: 20 }, { text: 'PC / Steam Deck', points: 10 }] },
        { id: 'ffa_fm5', prompt: 'Name something fans scream at a concert.', topAnswers: [{ text: 'Encore!', points: 34 }, { text: 'Artist’s Name', points: 28 }, { text: 'I Love You!', points: 20 }, { text: 'Song Lyrics', points: 11 }, { text: 'Saranghae!', points: 7 }] },
      ],
    },
  },
  {
    id: 'builtin_feud_travel_agri',
    title: 'Travel, Vacation & Country Life Feud',
    description:
      'Jet-set and probinsya-proud Family Feud covering airport habits, dream travel destinations, packing essentials, and Philippine farm life.',
    mode: 'family_feud',
    createdAt: '2026-01-26T08:25:00.000Z',
    updatedAt: '2026-01-26T08:25:00.000Z',
    isBuiltIn: true,
    familyFeud: {
      settings: {
        ...DEFAULT_FEUD_SETTINGS,
        defaultTeamAName: 'Team Jetset',
        defaultTeamBName: 'Team Probinsya',
      },
      rounds: [
        {
          id: 'fft_r1',
          prompt: 'Name a country Filipinos dream of visiting first with a passport.',
          multiplier: 1,
          answers: [
            { id: 'fft_r1_1', text: 'Japan', points: 36 },
            { id: 'fft_r1_2', text: 'South Korea', points: 25 },
            { id: 'fft_r1_3', text: 'Singapore', points: 14 },
            { id: 'fft_r1_4', text: 'Switzerland / Europe', points: 11 },
            { id: 'fft_r1_5', text: 'United States', points: 8 },
            { id: 'fft_r1_6', text: 'Thailand / Hong Kong', points: 6 },
          ],
        },
        {
          id: 'fft_r2',
          prompt: 'Name something travelers panic about forgetting before a flight.',
          multiplier: 1,
          answers: [
            { id: 'fft_r2_1', text: 'Passport / ID', points: 42 },
            { id: 'fft_r2_2', text: 'Phone Charger / Powerbank', points: 22 },
            { id: 'fft_r2_3', text: 'Boarding Pass / Wallet', points: 15 },
            { id: 'fft_r2_4', text: 'Toothbrush / Toiletries', points: 9 },
            { id: 'fft_r2_5', text: 'Medicine', points: 7 },
            { id: 'fft_r2_6', text: 'Underwear / Extra Clothes', points: 5 },
          ],
        },
        {
          id: 'fft_r3',
          prompt: 'Name something you ALWAYS see or hear early in the morning on a Philippine farm.',
          multiplier: 2,
          answers: [
            { id: 'fft_r3_1', text: 'Rooster Crowing', points: 38 },
            { id: 'fft_r3_2', text: 'Carabao / Cows', points: 22 },
            { id: 'fft_r3_3', text: 'Rice Fields / Sunrise', points: 17 },
            { id: 'fft_r3_4', text: 'Farmers Harvesting', points: 11 },
            { id: 'fft_r3_5', text: 'Smell of Coffee / Woodfire', points: 7 },
            { id: 'fft_r3_6', text: 'Dogs Barking', points: 5 },
          ],
        },
        {
          id: 'fft_r4',
          prompt: 'Name a Philippine tourist destination everyone recommends to foreigners.',
          multiplier: 3,
          answers: [
            { id: 'fft_r4_1', text: 'Boracay', points: 34 },
            { id: 'fft_r4_2', text: 'Palawan (El Nido / Coron)', points: 28 },
            { id: 'fft_r4_3', text: 'Bohol (Chocolate Hills)', points: 14 },
            { id: 'fft_r4_4', text: 'Siargao', points: 11 },
            { id: 'fft_r4_5', text: 'Cebu', points: 8 },
            { id: 'fft_r4_6', text: 'Baguio / Vigan', points: 5 },
          ],
        },
      ],
      fastMoneyPrompts: [
        { id: 'fft_fm1', prompt: 'Name something you put in a beach bag.', topAnswers: [{ text: 'Sunscreen', points: 36 }, { text: 'Towel', points: 28 }, { text: 'Sunglasses', points: 17 }, { text: 'Slippers / Flip-flops', points: 12 }, { text: 'Water Bottle', points: 7 }] },
        { id: 'fft_fm2', prompt: 'Name a crop grown widely in the Philippines.', topAnswers: [{ text: 'Rice', points: 44 }, { text: 'Coconut', points: 24 }, { text: 'Corn', points: 15 }, { text: 'Banana / Mango', points: 11 }, { text: 'Sugarcane', points: 6 }] },
        { id: 'fft_fm3', prompt: 'Name a seat preference on an airplane.', topAnswers: [{ text: 'Window Seat', points: 58 }, { text: 'Aisle Seat', points: 34 }, { text: 'Emergency Exit Row', points: 8 }] },
        { id: 'fft_fm4', prompt: 'Name a tropical fruit sold at roadside stalls.', topAnswers: [{ text: 'Mango', points: 38 }, { text: 'Buko (Coconut)', points: 26 }, { text: 'Banana', points: 17 }, { text: 'Pineapple', points: 11 }, { text: 'Rambutan / Lanzones', points: 8 }] },
        { id: 'fft_fm5', prompt: 'Name something you do right after checking into a hotel.', topAnswers: [{ text: 'Jump on the Bed', points: 32 }, { text: 'Connect to Wi-Fi', points: 26 }, { text: 'Check the Bathroom', points: 18 }, { text: 'Turn On Aircon', points: 15 }, { text: 'Take Photos', points: 9 }] },
      ],
    },
  },

  // =========================================================================
  // WHO WANTS TO BE A MILLIONAIRE — 3 NEW 15-TIER LADDERS (45 MCQs)
  // =========================================================================
  {
    id: 'builtin_millionaire_philippines',
    title: 'Philippines, Politics & OPM Millionaire',
    description:
      '15-question ₱1,000,000 hot seat climbing from national symbols and OPM hits to the 1987 Constitution, historic charters, and National Artists.',
    mode: 'millionaire',
    createdAt: '2026-01-26T08:30:00.000Z',
    updatedAt: '2026-01-26T08:30:00.000Z',
    isBuiltIn: true,
    millionaire: {
      settings: {
        ladder: MILLIONAIRE_LADDER,
        safeHavenIndices: [4, 9],
        questionTimerSec: 0,
        phoneFriendTimerSec: 30,
        audiencePollTimerSec: 20,
      },
      questions: [
        { id: 'mph_1', question: 'What is the smallest political unit in the Philippines?', options: ['Barangay', 'District', 'Province', 'Region'], correctIndex: 0, explanation: 'The barangay is the grassroots local government unit in the Philippines.' },
        { id: 'mph_2', question: 'Which P-Pop boy group sings the global hit "GENTO"?', options: ['BGYO', 'SB19', 'ALAMAT', 'BINI'], correctIndex: 1, explanation: 'SB19 released "GENTO" in 2023, sparking a worldwide dance craze.' },
        { id: 'mph_3', question: 'What is the official residence of the Philippine President?', options: ['Rizal Park', 'Intramuros', 'Malacañang Palace', 'Fort Santiago'], correctIndex: 2, explanation: 'Malacañang Palace sits along the Pasig River in San Miguel, Manila.' },
        { id: 'mph_4', question: 'Which Filipina singer is widely dubbed "Asia’s Songbird"?', options: ['Sarah Geronimo', 'Regine Velasquez', 'Moira Dela Torre', 'Lea Salonga'], correctIndex: 1, explanation: 'Regine Velasquez earned the title for her vocal range and chart legacy.' },
        { id: 'mph_5', question: 'How many elected senators compose the Senate of the Philippines?', options: ['12', '18', '24', '30'], correctIndex: 2, explanation: 'Half of the 24 senators are elected every three years for 6-year terms.' },
        { id: 'mph_6', question: 'Who was the lead vocalist and primary songwriter of the Eraserheads?', options: ['Chito Miranda', 'Rico Blanco', 'Ely Buendia', 'Ebe Dancel'], correctIndex: 2, explanation: 'Ely Buendia wrote iconic hits including "Ang Huling El Bimbo" and "Magasin".' },
        { id: 'mph_7', question: 'Which President changed Philippine Independence Day from July 4 to June 12?', options: ['Ramon Magsaysay', 'Diosdado Macapagal', 'Carlos P. Garcia', 'Elpidio Quirino'], correctIndex: 1, explanation: 'President Diosdado Macapagal issued Proclamation No. 28 in 1962.' },
        { id: 'mph_8', question: 'Which 1991 law decentralized authority to local government units in the Philippines?', options: ['RA 7160', 'RA 8424', 'RA 10173', 'RA 9003'], correctIndex: 0, explanation: 'Republic Act 7160 is the Local Government Code of 1991.' },
        { id: 'mph_9', question: 'Which band pioneered 1970s Manila Sound with "Annie Batungbakal" and "Manila"?', options: ['VST & Co.', 'Hotdog', 'Asin', 'Apo Hiking Society'], correctIndex: 1, explanation: 'Hotdog helped define the vibrant Manila Sound era of the mid-1970s.' },
        { id: 'mph_10', question: 'Under the 1987 Constitution, which body has exclusive power to initiate impeachment cases?', options: ['Senate', 'Supreme Court', 'House of Representatives', 'Ombudsman'], correctIndex: 2, explanation: 'The House initiates impeachment, while the Senate tries and decides.' },
        { id: 'mph_11', question: 'Who was the first Filipino composer ever named National Artist for Music (1973)?', options: ['Ryan Cayabyab', 'Antonio J. Molina', 'Lucio San Pedro', 'Levi Celerio'], correctIndex: 1, explanation: 'Antonio J. Molina received the honor in 1973.' },
        { id: 'mph_12', question: 'Which special anti-graft court tries corruption cases involving public officials?', options: ['Court of Tax Appeals', 'Sandiganbayan', 'Sharia Court', 'Court of Appeals'], correctIndex: 1, explanation: 'Sandiganbayan handles criminal and civil graft cases of government officials.' },
        { id: 'mph_13', question: 'In what year did Julian Felipe compose the melody of the Philippine national march?', options: ['1896', '1898', '1901', '1935'], correctIndex: 1, explanation: 'Julian Felipe composed "Marcha Nacional Filipina" for June 12, 1898.' },
        { id: 'mph_14', question: 'Which Supreme Court writ specifically protects the right to a balanced and healthful ecology?', options: ['Writ of Amparo', 'Writ of Habeas Data', 'Writ of Kalikasan', 'Writ of Mandamus'], correctIndex: 2, explanation: 'The Writ of Kalikasan was introduced by the PH Supreme Court in 2010.' },
        { id: 'mph_15', question: 'Which 1997 Republic Act recognizes and protects Indigenous Peoples’ Ancestral Domains?', options: ['IPRA (RA 8371)', 'CARPER (RA 9700)', 'AFMA (RA 8435)', 'Clean Air Act (RA 8749)'], correctIndex: 0, explanation: 'The Indigenous Peoples’ Rights Act (RA 8371) was enacted in October 1997.' },
      ],
    },
  },
  {
    id: 'builtin_millionaire_anime_pop',
    title: 'Anime, Celebrities & Pop Culture Millionaire',
    description:
      '15-tier ₱1,000,000 ladder spanning iconic anime heroes, K-Pop supergroups, Hollywood stars, Studio Ghibli masterpieces, and Oscar trivia.',
    mode: 'millionaire',
    createdAt: '2026-01-26T08:35:00.000Z',
    updatedAt: '2026-01-26T08:35:00.000Z',
    isBuiltIn: true,
    millionaire: {
      settings: {
        ladder: MILLIONAIRE_LADDER,
        safeHavenIndices: [4, 9],
        questionTimerSec: 0,
        phoneFriendTimerSec: 30,
        audiencePollTimerSec: 20,
      },
      questions: [
        { id: 'map_1', question: 'From which country does anime originate?', options: ['South Korea', 'Japan', 'China', 'Thailand'], correctIndex: 1, explanation: 'Anime refers to hand-drawn and computer animation originating from Japan.' },
        { id: 'map_2', question: 'Which yellow electric mouse Pokémon accompanies Ash Ketchum?', options: ['Charmander', 'Pikachu', 'Eevee', 'Squirtle'], correctIndex: 1, explanation: 'Pikachu has been the franchise mascot since 1996.' },
        { id: 'map_3', question: 'Which global pop superstar headlines "The Eras Tour"?', options: ['Ariana Grande', 'Taylor Swift', 'Dua Lipa', 'Katy Perry'], correctIndex: 1, explanation: 'Taylor Swift’s Eras Tour became the highest-grossing tour in history.' },
        { id: 'map_4', question: 'What is the dream of Naruto Uzumaki in the Hidden Leaf Village?', options: ['Pirate King', 'Hokage', 'Soul King', 'Number 1 Hero'], correctIndex: 1, explanation: 'Naruto strives to earn the village’s respect as Hokage.' },
        { id: 'map_5', question: 'Which Filipino-American star recorded "drivers license" and "good 4 u"?', options: ['Olivia Rodrigo', 'H.E.R.', 'Saweetie', 'Beabadoobee'], correctIndex: 0, explanation: 'Olivia Rodrigo’s debut album "SOUR" won three Grammy Awards.' },
        { id: 'map_6', question: 'Which Studio Ghibli film won the Academy Award for Best Animated Feature in 2003?', options: ['My Neighbor Totoro', 'Spirited Away', 'Princess Mononoke', 'Ponyo'], correctIndex: 1, explanation: 'Spirited Away became the first hand-drawn non-English winner.' },
        { id: 'map_7', question: 'What is the name of the apple-loving Shinigami in "Death Note"?', options: ['Rem', 'Ryuk', 'Gelus', 'Sidoh'], correctIndex: 1, explanation: 'Ryuk drops his notebook into the human world out of boredom.' },
        { id: 'map_8', question: 'Which South Korean director won Best Picture at the Oscars for "Parasite"?', options: ['Park Chan-wook', 'Bong Joon-ho', 'Lee Chang-dong', 'Kim Jee-woon'], correctIndex: 1, explanation: 'Bong Joon-ho swept four Oscars including Best Picture and Director.' },
        { id: 'map_9', question: 'Which anime studio animated "Demon Slayer: Kimetsu no Yaiba"?', options: ['MAPPA', 'Bones', 'ufotable', 'Madhouse'], correctIndex: 2, explanation: 'ufotable is renowned for fusing digital effects with fluid 2D animation.' },
        { id: 'map_10', question: 'What is the name of Luffy’s ship that replaced the Going Merry?', options: ['Red Force', 'Thousand Sunny', 'Moby Dick', 'Oro Jackson'], correctIndex: 1, explanation: 'Franky built the Thousand Sunny using Adam Treasure Wood.' },
        { id: 'map_11', question: 'Who holds the record as the youngest performer ever to complete an EGOT?', options: ['John Legend', 'Robert Lopez', 'Lin-Manuel Miranda', 'Jennifer Hudson'], correctIndex: 1, explanation: 'Filipino-American songwriter Robert Lopez achieved EGOT at age 39.' },
        { id: 'map_12', question: 'What is the literal Japanese meaning of the anime genre "isekai"?', options: ['Spirit realm', 'Different world', 'Hidden blade', 'Second chance'], correctIndex: 1, explanation: 'Isekai stories transport protagonists to another or parallel world.' },
        { id: 'map_13', question: 'Which 1988 cyberpunk anime film directed by Katsuhiro Otomo revolutionized global animation?', options: ['Akira', 'Ghost in the Shell', 'Cowboy Bebop', 'Paprika'], correctIndex: 0, explanation: 'Akira featured over 160,000 hand-drawn animation cels.' },
        { id: 'map_14', question: 'Which actor has won a record three Academy Awards for Best Actor?', options: ['Jack Nicholson', 'Tom Hanks', 'Daniel Day-Lewis', 'Marlon Brando'], correctIndex: 2, explanation: 'Daniel Day-Lewis won for My Left Foot, There Will Be Blood, and Lincoln.' },
        { id: 'map_15', question: 'Which 1963 TV series by Osamu Tezuka pioneered the modern Japanese anime model?', options: ['Speed Racer', 'Astro Boy', 'Lupin III', 'Mobile Suit Gundam'], correctIndex: 1, explanation: 'Astro Boy (Tetsuwan Atom) established weekly serialized TV anime.' },
      ],
    },
  },
  {
    id: 'builtin_millionaire_travel_world',
    title: 'World Travel & Geography Millionaire',
    description:
      '15-tier ₱1,000,000 adventure across world capitals, UNESCO wonders, Philippine islands, currencies, and aviation IATA airport codes.',
    mode: 'millionaire',
    createdAt: '2026-01-26T08:40:00.000Z',
    updatedAt: '2026-01-26T08:40:00.000Z',
    isBuiltIn: true,
    millionaire: {
      settings: {
        ladder: MILLIONAIRE_LADDER,
        safeHavenIndices: [4, 9],
        questionTimerSec: 0,
        phoneFriendTimerSec: 30,
        audiencePollTimerSec: 20,
      },
      questions: [
        { id: 'mtr_1', question: 'What is the capital city of Japan?', options: ['Osaka', 'Tokyo', 'Kyoto', 'Seoul'], correctIndex: 1, explanation: 'Tokyo is the world’s most populous metropolitan area.' },
        { id: 'mtr_2', question: 'Which Philippine island in Aklan is famous for powdery white sand?', options: ['Boracay', 'Siquijor', 'Batanes', 'Guimaras'], correctIndex: 0, explanation: 'Boracay’s White Beach spans roughly 4 kilometers.' },
        { id: 'mtr_3', question: 'What is the official currency used across France, Italy, and Spain?', options: ['Franc', 'Pound', 'Euro', 'Mark'], correctIndex: 2, explanation: 'The Euro is shared across 20 Eurozone member states.' },
        { id: 'mtr_4', question: 'In which city does the iconic Eiffel Tower stand?', options: ['Rome', 'Paris', 'Madrid', 'Berlin'], correctIndex: 1, explanation: 'Built for the 1889 World’s Fair, it dominates the Paris skyline.' },
        { id: 'mtr_5', question: 'What is the 3-letter IATA airport code for Manila’s NAIA?', options: ['MIA', 'MNL', 'PHL', 'NAA'], correctIndex: 1, explanation: 'MNL serves as the primary international gateway to the Philippines.' },
        { id: 'mtr_6', question: 'Which city is the official capital of Australia?', options: ['Sydney', 'Melbourne', 'Canberra', 'Brisbane'], correctIndex: 2, explanation: 'Canberra was purpose-built between Sydney and Melbourne.' },
        { id: 'mtr_7', question: 'Which ancient rose-red city in Jordan is carved directly into sandstone cliffs?', options: ['Palmyra', 'Petra', 'Jerash', 'Luxor'], correctIndex: 1, explanation: 'Petra’s Al-Khazneh treasury facade is a Wonder of the Modern World.' },
        { id: 'mtr_8', question: 'Which Philippine island is called the "Surfing Capital of the Philippines"?', options: ['Siargao', 'Camiguin', 'Samar', 'Mindoro'], correctIndex: 0, explanation: 'Siargao’s Cloud 9 break attracts surfers from around the globe.' },
        { id: 'mtr_9', question: 'What is the standard UTC time offset of the Philippines?', options: ['UTC+7', 'UTC+8', 'UTC+9', 'UTC+5'], correctIndex: 1, explanation: 'Philippine Standard Time stays at UTC+8 year-round.' },
        { id: 'mtr_10', question: 'Which European capital united Buda and Pest across the Danube in 1873?', options: ['Prague', 'Vienna', 'Budapest', 'Belgrade'], correctIndex: 2, explanation: 'The Chain Bridge famously connects historic Buda and Pest.' },
        { id: 'mtr_11', question: 'Which 3-letter IATA code belongs to Seoul’s Incheon International Airport?', options: ['SEL', 'ICN', 'KOR', 'PUS'], correctIndex: 1, explanation: 'ICN is one of Asia’s busiest international transit hubs.' },
        { id: 'mtr_12', question: 'Which remote Philippine island is nicknamed the "Island Born of Fire"?', options: ['Camiguin', 'Romblon', 'Marinduque', 'Biliran'], correctIndex: 0, explanation: 'Camiguin has more volcanoes per sq km than any other island.' },
        { id: 'mtr_13', question: 'Which country’s official currency is the Dong (VND)?', options: ['Thailand', 'Cambodia', 'Vietnam', 'Laos'], correctIndex: 2, explanation: 'The Vietnamese Dong has served as Vietnam’s currency since 1978.' },
        { id: 'mtr_14', question: 'Which sovereign national capital is the southernmost on Earth?', options: ['Canberra', 'Santiago', 'Wellington', 'Buenos Aires'], correctIndex: 2, explanation: 'Wellington, New Zealand sits at 41.29° S latitude.' },
        { id: 'mtr_15', question: 'Which medieval Ethiopian rock city contains 11 monolithic churches carved downward from stone?', options: ['Aksum', 'Lalibela', 'Gondar', 'Timbuktu'], correctIndex: 1, explanation: 'Lalibela is a UNESCO World Heritage site dating back to the 12th–13th century.' },
      ],
    },
  },

  // =========================================================================
  // THE FLOOR — FOCUSED 8-CATEGORY PINOY, ANIME & POP CULTURE SHOWCASE
  // =========================================================================
  {
    id: 'builtin_floor_pop_pinoy',
    title: 'The Floor: Pinoy, Anime & Pop Culture',
    description:
      'Rapid-fire 8-category picture duel edition (160 real pictures) spanning Philippine Politics, OPM & P-Pop, Celebrities, World Travel, Anime & Manga, K-Pop & K-Drama, Video Games & Consoles, and Philippine Agriculture.',
    mode: 'the_floor',
    createdAt: '2026-01-26T08:45:00.000Z',
    updatedAt: '2026-01-26T08:45:00.000Z',
    isBuiltIn: true,
    theFloor: {
      settings: {
        startingClockSec: 45,
        passPenaltySec: 3,
        duelWinPrize: 5000,
      },
      categories: FLOOR_POP_PINOY_PRESET_CATEGORIES,
    },
  },

  // =========================================================================
  // ARE YOU SMARTER THAN A 5TH GRADER? — 4 NEW BUILT-IN PACKS
  // =========================================================================
  {
    id: 'builtin_smarter_ph_politics',
    title: 'Are You Smarter Than a 5th Grader? PH Politics',
    description:
      '60 Philippine politics and civics questions scaling from Grade 1 barangay basics up to Grade 6 constitutional writs, impeachment rules, and landmark laws.',
    mode: 'smarter_5th_grader',
    createdAt: '2026-01-26T08:50:00.000Z',
    updatedAt: '2026-01-26T08:50:00.000Z',
    isBuiltIn: true,
    smarter5th: {
      settings: {
        pack: 'ph_politics',
        answerTimerSec: 22,
        finalTimerSec: 28,
      },
      customQuestions: [],
    },
  },
  {
    id: 'builtin_smarter_opm',
    title: 'Are You Smarter Than a 5th Grader? OPM Edition',
    description:
      '60 Original Pilipino Music questions climbing from Grade 1 folk songs, BINI & SB19 to Grade 6 Manila Sound, Pinoy Rock, and National Artists.',
    mode: 'smarter_5th_grader',
    createdAt: '2026-01-26T08:55:00.000Z',
    updatedAt: '2026-01-26T08:55:00.000Z',
    isBuiltIn: true,
    smarter5th: {
      settings: {
        pack: 'opm_music',
        answerTimerSec: 20,
        finalTimerSec: 25,
      },
      customQuestions: [],
    },
  },
  {
    id: 'builtin_smarter_anime_pop',
    title: 'Are You Smarter Than a 5th Grader? Anime & Celebs',
    description:
      '60 Anime, Hollywood & PH Showbiz questions scaling from Grade 1 favorites like Pikachu & Pacman to Grade 6 anime studios, Oscars, and cinema history.',
    mode: 'smarter_5th_grader',
    createdAt: '2026-01-26T09:00:00.000Z',
    updatedAt: '2026-01-26T09:00:00.000Z',
    isBuiltIn: true,
    smarter5th: {
      settings: {
        pack: 'anime_pop',
        answerTimerSec: 20,
        finalTimerSec: 25,
      },
      customQuestions: [],
    },
  },
  {
    id: 'builtin_smarter_travel',
    title: 'Are You Smarter Than a 5th Grader? World Travel',
    description:
      '60 Travel & Geography questions scaling from Grade 1 landmarks and Boracay to Grade 6 IATA codes, Schengen rules, capitals, and currencies.',
    mode: 'smarter_5th_grader',
    createdAt: '2026-01-26T09:05:00.000Z',
    updatedAt: '2026-01-26T09:05:00.000Z',
    isBuiltIn: true,
    smarter5th: {
      settings: {
        pack: 'world_travel',
        answerTimerSec: 20,
        finalTimerSec: 25,
      },
      customQuestions: [],
    },
  },
];
