import type { ScattergoriesCategoryPack, ScattergoriesSettings } from '../types';

export const SCATTERGORIES_STANDARD_LETTERS = [
  'A', 'B', 'C', 'D', 'E', 'F', 'G', 'H', 'I', 'J',
  'K', 'L', 'M', 'N', 'O', 'P', 'R', 'S', 'T', 'W',
] as const;

export const SCATTERGORIES_FULL_LETTERS = [
  'A', 'B', 'C', 'D', 'E', 'F', 'G', 'H', 'I', 'J',
  'K', 'L', 'M', 'N', 'O', 'P', 'Q', 'R', 'S', 'T',
  'U', 'V', 'W', 'X', 'Y', 'Z',
] as const;

export const SCATTERGORIES_PACK_META: Record<
  ScattergoriesCategoryPack,
  { id: ScattergoriesCategoryPack; label: string; shortLabel: string; description: string }
> = {
  classic_mix: {
    id: 'classic_mix',
    label: 'Classic Mix',
    shortLabel: 'Classic',
    description: 'Timeless tabletop prompts spanning everyday objects, food, places, and quick thinking.',
  },
  pop_culture: {
    id: 'pop_culture',
    label: 'Pop Culture & Fun',
    shortLabel: 'Pop Culture',
    description: 'Movies, music, internet humor, dating hot takes, and modern party-night favorites.',
  },
  all_ages_family: {
    id: 'all_ages_family',
    label: 'All-Ages Family',
    shortLabel: 'Family',
    description: 'Clean, upbeat categories everyone from kids to grandparents can shout and laugh over.',
  },
  philippines: {
    id: 'philippines',
    label: 'Philippines',
    shortLabel: 'Philippines',
    description: 'Filipino food, provinces, landmarks, street games, festivals, OPM, heroes, and everyday Pinoy life.',
  },
  philippine_agriculture: {
    id: 'philippine_agriculture',
    label: 'Philippine Agriculture',
    shortLabel: 'PH Agri',
    description: 'Crops, palay and corn farming, tropical fruits, livestock, aquaculture, tools, soils, pests, and PH agri agencies.',
  },
  custom: {
    id: 'custom',
    label: 'Custom List',
    shortLabel: 'Custom',
    description: 'Write or paste your own custom categories for themed events, classrooms, or parties.',
  },
};

export const CLASSIC_MIX_CATEGORIES: string[] = [
  // Seed 1-20
  'Things that are cold',
  'Fruits or vegetables',
  'Things you find in a kitchen',
  'Famous fictional characters',
  'Things that have wheels',
  'Occupations / Jobs',
  'Things you do in the morning',
  'Musical instruments',
  'Animals found in water',
  'Things that are sticky',
  'Breakfast foods',
  'School subjects',
  'Things in a wallet or purse',
  'Excuses for being late',
  'Things that can break easily',
  'Sports equipment',
  'Things you shout',
  'Items in a bathroom',
  'Board games or video games',
  'Things found at the beach',
  // Expanded 21-40
  'Things that are hot',
  'Tools in a toolbox',
  'Items of clothing',
  'Types of drinks',
  'Things with buttons',
  'Things that fly',
  'Parts of the body',
  'Things in a living room',
  'Modes of transportation',
  'Things that are round',
  'Condiments or sauces',
  'Things you plug in',
  'Items in an office desk',
  'Reasons to celebrate',
  'Things found in a hospital',
  'Things made of glass',
  'Kinds of weather',
  'Things you mail or ship',
  'Hobbies or pastimes',
  'Things with pockets',
];

export const POP_CULTURE_CATEGORIES: string[] = [
  // Seed 21-40
  'Movies with a one-word title',
  "TV shows you've binge-watched",
  'Songs played at weddings',
  "Things you'd buy if you won the lottery",
  'Bad gifts to give on a first date',
  'Superpowers',
  'Memes or internet slang',
  'Pizza toppings',
  'Karaoke songs',
  'Things that make you cringe',
  'Fictional places',
  'Video game characters',
  'Coffee shop orders',
  'Apps on your phone',
  'Things you bring to a party',
  'Villains in movies or TV',
  'Street foods',
  "Celebrities you'd invite to dinner",
  'Red flags in a relationship',
  'Things people lie about',
  // Expanded 21-40
  'Green flags in a relationship',
  'Animated movies',
  'Music bands or solo artists',
  'Fast food menu items',
  'Things you google at 2 AM',
  'Podcast or YouTube topics',
  'Boardwalk or carnival snacks',
  'Classic sitcoms',
  'Brands with iconic logos',
  'Things that go viral online',
  'Reality TV tropes',
  'Halloween costumes',
  'Songs everyone knows the chorus to',
  'Weekend brunch orders',
  'Things you find in a thrift store',
  'Superhero gadgets or weapons',
  'Streaming binge snacks',
  'Emoji meanings or reactions',
  'Things that ruin a movie night',
  'Bucket list destinations',
];

export const ALL_AGES_FAMILY_CATEGORIES: string[] = [
  'Animals you see at the zoo',
  'Ice cream flavors',
  'Things you take on a picnic',
  'Colors or shades of color',
  'Things that grow in a garden',
  'Fairy tale or storybook characters',
  'Things you wear in the rain',
  'School supplies',
  'Sandbox or playground items',
  'Things that sparkle or shine',
  'Kinds of candy or sweets',
  'Cartoon animals',
  'Things in a bedroom',
  'Birthday party decorations',
  'Pets people keep at home',
  'Things that are fluffy or soft',
  'Camping gear',
  'Dinosaurs or prehistoric creatures',
  'Things you pack in a suitcase',
  'Kinds of cookies or cakes',
  'Things found in outer space',
  'Sports you can play in a gym',
  'Holiday traditions',
  'Things with tails',
  'Things that make noise',
  'Shapes or patterns',
  'Kinds of birds',
  'Things you draw with',
  'Foods you eat with a spoon',
  'Insects or bugs',
  'Things found in a park',
  'Kinds of soup or noodles',
  'Things made of wood',
  'Things that bounce',
  'Things you find in a library',
  'Trees or flowers',
  'Kitchen appliances',
  'Things you see on a road trip',
  'Board game pieces or actions',
  'Things that glow in the dark',
];

export const PHILIPPINES_CATEGORIES: string[] = [
  'Philippine provinces',
  'Cities or municipalities in the Philippines',
  'Classic Filipino viands (ulam)',
  'Filipino street foods',
  'Filipino desserts or kakanin',
  'Philippine festivals (fiestas)',
  'Tourist spots or landmarks in the Philippines',
  'Filipino national heroes or historical figures',
  'OPM singers, bands, or songs',
  'Filipino movies or teleseryes',
  'Filipino actors, actresses, or comedians',
  'Things found in a sari-sari store',
  'Things inside a jeepney or tricycle',
  'Filipino childhood street games (laro)',
  'Tagalog or regional everyday expressions',
  'Philippine islands or beaches',
  'Volcanoes, mountains, or rivers in the Philippines',
  'Items brought home as pasalubong',
  'Filipino breakfast (silog) items',
  'Things seen at a Filipino fiesta or handaan',
  'Traditional Filipino dances or crafts',
  'Philippine universities or schools',
  'Filipino merienda snacks',
  'Things found in a palengke (wet market)',
  'Philippine wildlife or endemic animals',
  'Famous Filipino brands or fast food items',
  'Filipino superstitions or folklore creatures',
  'Modes of transport in the Philippines',
  'Things Pinoys do during typhoons or brownouts',
  'Filipino holiday or Noche Buena traditions',
  'Regional delicacies across Luzon, Visayas, and Mindanao',
  'Philippine soups or noodles (sabaw)',
  'Things every Filipino household has',
  'Famous malls or landmarks in Metro Manila',
  'Filipino condiments or sawsawan',
  'Languages or dialects spoken in the Philippines',
  'Philippine sports icons or popular sports',
  'Classic Pinoy excuses',
  'Things you hear at a barangay or town plaza',
  'Colors, flowers, or symbols of the Philippines',
];

export const PHILIPPINE_AGRICULTURE_CATEGORIES: string[] = [
  'High-value crops grown in the Philippines',
  'Varieties of rice (palay) or corn',
  'Philippine tropical fruits',
  'Lowland or highland vegetables (gulay)',
  'Root crops and tubers grown locally',
  'Livestock and poultry animals raised on PH farms',
  'Fish and aquaculture species in the Philippines',
  'Common agricultural pests or insects in PH farms',
  'Plant or crop diseases affecting PH agriculture',
  'Traditional or modern Filipino farm tools',
  'Farm machines or mechanization equipment',
  'Organic fertilizers or soil amendments',
  'Soil types or land features in the Philippines',
  'Irrigation methods or water sources for farms',
  'Philippine agricultural agencies or institutes (DA, PhilRice, etc.)',
  'Major agricultural-producing provinces in the Philippines',
  'Coconut products or by-products',
  'Sugarcane, coffee, cacao, or abaca products',
  'Spices, herbs, or aromatic crops grown locally',
  'Ornamental plants or cut flowers in the PH',
  'Steps in rice production from land prep to harvest',
  'Post-harvest facilities or storage items',
  'Food processing or value-added farm products',
  'Common weeds found in Philippine fields',
  'Forage, pasture, or animal feed ingredients',
  'Seedling propagation or nursery supplies',
  'Sustainable or climate-smart farming practices',
  'Common livestock diseases or veterinary terms',
  'Marine or coastal resources and gear',
  'Forestry or agroforestry tree species in the PH',
  'Farm record-keeping or agribusiness terms',
  'Weather or climate terms affecting PH farming',
  'Agricultural cooperatives or farmer programs',
  'Mushroom or urban gardening crops',
  'Swine, cattle, carabao, or goat breeds',
  'Native poultry or duck farming items',
  'Beekeeping, sericulture, or specialty farming items',
  'Soil conservation or erosion-control practices',
  'Things sold in a local agri-vet or bagsakan market',
  'Challenges or risks faced by Filipino farmers',
];

export const SCATTERGORIES_CATEGORY_BANKS: Record<
  Exclude<ScattergoriesCategoryPack, 'custom'>,
  string[]
> = {
  classic_mix: CLASSIC_MIX_CATEGORIES,
  pop_culture: POP_CULTURE_CATEGORIES,
  all_ages_family: ALL_AGES_FAMILY_CATEGORIES,
  philippines: PHILIPPINES_CATEGORIES,
  philippine_agriculture: PHILIPPINE_AGRICULTURE_CATEGORIES,
};

export const SCATTERGORIES_TIMER_PRESETS = [10, 15, 20, 30, 45, 60] as const;

export const DEFAULT_SCATTERGORIES_SETTINGS: ScattergoriesSettings = {
  totalRounds: 3,
  categoriesPerRound: 12,
  questionTimerSec: 20,
  timerDurationSec: 20,
  letterPool: 'standard_20',
  categoryPack: 'classic_mix',
  customCategories: [],
  alliterationBonus: true,
  soundEffectsEnabled: true,
};

export function parseCustomCategoriesText(raw: string): string[] {
  const seen = new Set<string>();
  const out: string[] = [];
  raw
    .split(/\r?\n/)
    .map((line) => line.replace(/^\s*\d+[.)\-:]\s*/, '').trim())
    .forEach((clean) => {
      if (!clean) return;
      const key = clean.toLowerCase();
      if (seen.has(key)) return;
      seen.add(key);
      out.push(clean.slice(0, 120));
    });
  return out;
}

export function getTotalBankCategoryCount(): number {
  const set = new Set<string>([
    ...CLASSIC_MIX_CATEGORIES,
    ...POP_CULTURE_CATEGORIES,
    ...ALL_AGES_FAMILY_CATEGORIES,
    ...PHILIPPINES_CATEGORIES,
    ...PHILIPPINE_AGRICULTURE_CATEGORIES,
  ]);
  return set.size;
}
