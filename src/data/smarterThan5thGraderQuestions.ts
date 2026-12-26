import type { Smarter5thPack } from '../types.ts';
import { SMARTER_AGRICULTURE_QUESTIONS } from './smarterAgricultureQuestions.ts';
import { SMARTER_PHILIPPINES_QUESTIONS } from './smarterPhilippinesQuestions.ts';
import { SMARTER_PH_POLITICS_QUESTIONS } from './smarterPhPoliticsQuestions.ts';
import { SMARTER_OPM_QUESTIONS } from './smarterOpmQuestions.ts';
import { SMARTER_ANIME_CELEB_QUESTIONS } from './smarterAnimeCelebQuestions.ts';
import { SMARTER_TRAVEL_QUESTIONS } from './smarterTravelQuestions.ts';

export interface Smarter5thQuestion {
  id: string;
  grade: 1 | 2 | 3 | 4 | 5 | 6;
  subjectGroup: string;
  subCategory: string;
  question: string;
  options: [string, string, string, string];
  correctAnswer: string;
}

export const SMARTER_5TH_GRADE_POINTS: Record<1 | 2 | 3 | 4 | 5 | 6, number> = {
  1: 100,
  2: 150,
  3: 200,
  4: 250,
  5: 300,
  6: 500,
};

type TupleQ = [
  grade: 1 | 2 | 3 | 4 | 5 | 6,
  subjectGroup: string,
  subCategory: string,
  question: string,
  correct: string,
  d1: string,
  d2: string,
  d3: string,
];

const RAW_CLASSROOM: TupleQ[] = [
  [1,"Math","Addition","What is 4 + 5?","9","8","10","11"],
  [1,"Math","Subtraction","What is 10 - 3?","7","6","8","9"],
  [1,"Math","Counting","Which number comes right after 19?","20","18","21","29"],
  [1,"Math","Addition","What is 6 + 6?","12","10","11","14"],
  [1,"Math","Word Problems","If you have 8 apples and eat 2, how many are left?","6","5","7","10"],
  [1,"Math","Shapes","How many sides does a triangle have?","3","4","5","6"],
  [1,"Math","Time","How many minutes are in one hour?","60","30","45","100"],
  [1,"Math","Counting","Which number is greater: 42 or 24?","42","24","They are equal","14"],
  [1,"Math","Addition","What is 9 + 7?","16","15","17","18"],
  [1,"Math","Shapes","Which shape is completely round with zero corners?","Circle","Square","Rectangle","Triangle"],
  [1,"Science","Animals","Which animal barks and wags its tail?","Dog","Cat","Duck","Frog"],
  [1,"Science","Plants","Which part of a plant uses sunlight to make food?","Leaves","Roots","Rocks","Bark"],
  [1,"Science","Space","What star lights up Earth during the day?","The Sun","The Moon","Mars","Comet"],
  [1,"Science","Senses","Which body part do you use to hear music?","Ears","Nose","Elbows","Knees"],
  [1,"Science","Weather","What falls from clouds as frozen white flakes in winter?","Snow","Sand","Mud","Smoke"],
  [1,"Science","Water","What happens to an ice cube when left in the warm sun?","It melts into water","It turns into wood","It grows larger","It freezes harder"],
  [1,"Science","Animals","How many legs does a spider have?","8","4","6","10"],
  [1,"Science","Animals","What is a baby frog called when it swims in water?","Tadpole","Kitten","Puppy","Calf"],
  [1,"Science","Human Body","How many fingers and thumbs are on two normal hands combined?","10","5","8","12"],
  [1,"Science","Earth","What do humans breathe in to stay alive?","Air (Oxygen)","Saltwater","Soil","Dust"],
  [1,"English","Grammar","Which word is a naming word (noun)?","School","Run","Happily","Blue"],
  [1,"English","Phonics","Which word rhymes with \"cat\"?","Hat","Dog","Car","Cup"],
  [1,"English","Spelling","How do you spell the color of grass?","GREEN","GREAN","GRENE","GRAEN"],
  [1,"English","Opposites","What is the opposite of \"hot\"?","Cold","Warm","Bright","Fast"],
  [1,"English","Opposites","What is the opposite of \"tall\"?","Short","Wide","Heavy","Loud"],
  [1,"English","Vocabulary","Which word means a baby dog?","Puppy","Kitten","Cub","Foal"],
  [1,"English","Phonics","What is the first vowel in the alphabet?","A","B","E","Z"],
  [1,"English","Punctuation","What mark ends a simple telling sentence?","Period (.)","Question mark (?)","Comma (,)","Colon (:)"],
  [1,"English","Rhyming","Which word rhymes with \"star\"?","Car","Sun","Moon","Tree"],
  [1,"English","Grammar","What is the plural of \"book\"?","Books","Bookes","Bookies","Booken"],
  [1,"Social Studies","Calendar","How many days are in a week?","7","5","10","12"],
  [1,"Social Studies","Calendar","Which month is the first month of the year?","January","March","December","July"],
  [1,"Social Studies","Community","Who puts out fires and rescues people from burning buildings?","Firefighter","Chef","Librarian","Tailor"],
  [1,"Social Studies","Community","Where do you go to borrow books to read at home?","Library","Bakery","Garage","Pharmacy"],
  [1,"Social Studies","Geography","What planet do we live on?","Earth","Venus","Jupiter","Saturn"],
  [1,"Social Studies","Safety","What color traffic light tells cars to stop?","Red","Green","Blue","White"],
  [1,"Social Studies","Holidays","Which holiday celebrates the start of a brand-new calendar year on January 1?","New Year’s Day","Halloween","Thanksgiving","Earth Day"],
  [1,"Social Studies","Community","Who flies airplanes across the sky?","Pilot","Dentist","Farmer","Plumber"],
  [1,"Arts & Music","Colors","What color do you get when you mix red and yellow paint?","Orange","Green","Purple","Black"],
  [1,"Arts & Music","Colors","What color do you get when you mix blue and yellow paint?","Green","Red","Pink","Brown"],
  [1,"Arts & Music","Music","Which musical instrument has black and white keys?","Piano","Drum","Flute","Trumpet"],
  [1,"Arts & Music","Music","Which small four-stringed wooden instrument do you strum like a mini guitar?","Ukulele","Cymbal","Tuba","Harmonica"],
  [1,"Math","Addition","What is 10 + 10?","20","15","25","30"],
  [1,"Math","Counting","Skip counting by 2s: 2, 4, 6, ___?","8","7","9","10"],
  [1,"Science","Nature","How many colors are usually listed in a classic rainbow?","7","3","12","2"],
  [1,"English","Alphabet","How many letters are in the English alphabet?","26","24","28","30"],
  [1,"Social Studies","Safety","What should you always wear in the car seat for safety?","Seatbelt","Sunglasses","Backpack","Boots"],
  [1,"Arts & Music","Colors","Which three colors are the traditional primary colors in painting?","Red, Yellow, Blue","Green, Orange, Purple","Black, White, Gray","Pink, Brown, Gold"],
  [2,"Math","Multiplication","What is 3 × 4?","12","7","15","16"],
  [2,"Math","Place Value","In the number 348, what digit is in the tens place?","4","3","8","34"],
  [2,"Math","Subtraction","What is 50 - 18?","32","28","38","42"],
  [2,"Math","Fractions","If a pizza is cut into 4 equal slices and you eat 1, what fraction did you eat?","1/4","1/2","3/4","1/3"],
  [2,"Math","Shapes","How many sides does a hexagon have?","6","5","7","8"],
  [2,"Math","Multiplication","What is 5 × 6?","30","25","35","36"],
  [2,"Math","Division","If 18 candies are shared equally among 3 friends, how many does each get?","6","5","7","9"],
  [2,"Math","Calendar","How many months are in one year?","12","10","14","52"],
  [2,"Math","Geometry","How many faces does a standard cube have?","6","4","8","12"],
  [2,"Math","Measurement","How many centimeters are in 1 meter?","100","10","50","1,000"],
  [2,"Science","States of Matter","Steam rising from a boiling kettle is water in which state?","Gas","Solid","Crystal","Rock"],
  [2,"Science","Animals","Which large mammal sleeps hanging upside down or flies at night using echolocation?","Bat","Eagle","Owl","Squirrel"],
  [2,"Science","Earth","What are the giant moving pieces of Earth’s crust called that cause earthquakes when they shift?","Tectonic plates","Cloud banks","Icebergs","Sand dunes"],
  [2,"Science","Space","Which planet is famous for its bright icy rings?","Saturn","Mercury","Mars","Venus"],
  [2,"Science","Human Body","Which organ inside your chest pumps blood around your whole body?","Heart","Stomach","Brain","Liver"],
  [2,"Science","Animals","Which group of cold-blooded animals breathes with gills and has fins?","Fish","Mammals","Birds","Amphibians"],
  [2,"Science","Magnets","What are the two ends of a bar magnet called?","North pole and South pole","East tip and West tip","Up corner and Down corner","Hot end and Cold end"],
  [2,"Science","Insects","How many legs do all true insects have?","6","4","8","10"],
  [2,"Science","Weather","What instrument measures how hot or cold the air is?","Thermometer","Compass","Ruler","Scale"],
  [2,"Science","Life Cycles","What protects a caterpillar while it transforms into a butterfly?","Chrysalis (Pupa)","Nest","Burrow","Shell"],
  [2,"English","Grammar","Which word is an action word (verb)?","Jump","Table","Happy","Softly"],
  [2,"English","Grammar","Which word is a describing word (adjective)?","Sparkling","Run","Pencil","Quickly"],
  [2,"English","Contractions","What two words make the contraction \"don’t\"?","Do not","Did not","Does not","Done yet"],
  [2,"English","Synonyms","Which word means almost the same as \"enormous\"?","Huge","Tiny","Fast","Quiet"],
  [2,"English","Compound Words","Which pair forms a valid compound word?","Sun + flower = Sunflower","Cat + dog = Catdog","Pen + desk = Pendesk","Tree + fish = Treefish"],
  [2,"English","Spelling","Choose the correctly spelled animal:","ELEPHANT","ELEFANT","ELIPHANT","ELAPHANT"],
  [2,"English","Grammar","What is the plural of \"child\"?","Children","Childs","Childes","Childen"],
  [2,"English","Vocabulary","What is a group of fish swimming together called?","School","Pack","Flock","Herd"],
  [2,"English","Alphabet","Which word comes first in alphabetical order?","Apple","Banana","Cherry","Date"],
  [2,"English","Punctuation","Which punctuation mark shows strong excitement?","Exclamation point (!)","Period (.)","Comma (,)","Apostrophe (’)"],
  [2,"Social Studies","Geography","How many continents are there on Earth?","7","5","6","9"],
  [2,"Social Studies","Geography","Which continent is home to countries like Brazil, Peru, and Argentina?","South America","Europe","Asia","Australia"],
  [2,"Social Studies","Directions","On a standard compass, which direction is opposite North?","South","East","West","Northwest"],
  [2,"Social Studies","History","Which ancient civilization built the Great Pyramids of Giza?","Ancient Egypt","Ancient Rome","Vikings","Aztecs"],
  [2,"Social Studies","Civics","What do you call a set of rules that a city or country’s citizens must follow?","Laws","Riddles","Menus","Poems"],
  [2,"Social Studies","Geography","Which is the largest ocean on Earth?","Pacific Ocean","Atlantic Ocean","Indian Ocean","Arctic Ocean"],
  [2,"Social Studies","Maps","What box on a map explains what symbols and colors mean?","Map key / Legend","Compass rose","Scale bar","Latitude"],
  [2,"Social Studies","Community","What is the difference between a \"need\" and a \"want\"?","Needs are essential to survive; wants are nice to have","Wants are always free","Needs cost more than wants","They mean the exact same thing"],
  [2,"Arts & Music","Music","How many lines are on a standard musical staff?","5","3","4","8"],
  [2,"Arts & Music","Art","Who painted \"The Starry Night\" showing a swirling night sky?","Vincent van Gogh","Leonardo da Vinci","Pablo Picasso","Claude Monet"],
  [2,"Arts & Music","Music","Which brass instrument has a long sliding tube to change notes?","Trombone","Clarinet","Violin","Xylophone"],
  [2,"Arts & Music","Colors","What color do you get when you mix red and blue paint?","Purple","Orange","Green","Brown"],
  [2,"Math","Odd & Even","Which of these numbers is an EVEN number?","28","13","35","49"],
  [2,"Math","Time","If a clock shows 3:30, where is the long minute hand pointing?","At the 6","At the 3","At the 12","At the 9"],
  [2,"Science","Habitats","Which dry habitat receives very little rain and is home to cacti and camels?","Desert","Rainforest","Coral reef","Tundra"],
  [2,"English","Grammar","What is the past tense of \"go\"?","Went","Goed","Going","Goes"],
  [2,"Social Studies","Geography","Which country is shaped like a high-heeled boot in Europe?","Italy","Spain","France","Greece"],
  [2,"Arts & Music","Music","In music, what does \"forte\" tell musicians to play?","Loudly","Very softly","Slowly","Stop playing"],
  [3,"Math","Multiplication","What is 8 × 7?","56","54","48","63"],
  [3,"Math","Division","What is 72 ÷ 9?","8","7","9","6"],
  [3,"Math","Geometry","What is the perimeter of a square whose sides each measure 9 cm?","36 cm","18 cm","27 cm","81 cm"],
  [3,"Math","Geometry","What is the area of a rectangle that is 7 meters long and 4 meters wide?","28 sq m","11 sq m","22 sq m","14 sq m"],
  [3,"Math","Fractions","Which fraction is equivalent to 1/2?","4/8","3/8","2/5","4/6"],
  [3,"Math","Rounding","What is 467 rounded to the nearest hundred?","500","400","460","470"],
  [3,"Math","Word Problems","A train leaves at 2:15 PM and arrives 45 minutes later. What time does it arrive?","3:00 PM","2:50 PM","3:15 PM","2:45 PM"],
  [3,"Math","Multiplication","What is 12 × 6?","72","66","78","64"],
  [3,"Math","Numbers","What is the Roman numeral for 10?","X","V","L","C"],
  [3,"Math","Data","Which graph uses bars of different heights to compare data categories?","Bar graph","Venn diagram","Pie crust","Flowchart"],
  [3,"Science","Space","How many planets are in our Solar System?","8","7","9","10"],
  [3,"Science","Space","Which planet is closest to the Sun?","Mercury","Venus","Earth","Mars"],
  [3,"Science","Physics","What invisible force pulls all objects with mass toward Earth’s center?","Gravity","Magnetism","Friction","Static"],
  [3,"Science","Energy","What force slows down a rolling soccer ball when it rubs against grass?","Friction","Inertia","Lift","Buoyancy"],
  [3,"Science","Biology","Animals that eat ONLY plants are called what?","Herbivores","Carnivores","Omnivores","Decomposers"],
  [3,"Science","Biology","Animals that eat BOTH plants and meat are called what?","Omnivores","Herbivores","Carnivores","Producers"],
  [3,"Science","Water Cycle","When liquid water turns into invisible water vapor rising into the sky, what is that called?","Evaporation","Precipitation","Condensation","Runoff"],
  [3,"Science","Rocks","What molten rock is called AFTER it erupts onto Earth’s surface from a volcano?","Lava","Magma","Granite","Sediment"],
  [3,"Science","Human Body","What hard framework of 206 bones supports the adult human body?","Skeleton","Muscular system","Nervous system","Digestive tract"],
  [3,"Science","Simple Machines","A seesaw or crowbar balanced on a fulcrum is an example of which simple machine?","Lever","Pulley","Screw","Wheel and axle"],
  [3,"English","Grammar","Which part of speech describes a verb, adjective, or another adverb (often ending in -ly)?","Adverb","Noun","Preposition","Pronoun"],
  [3,"English","Prefixes","What does the prefix \"re-\" mean in words like \"rewrite\" and \"replay\"?","Again","Not","Before","Opposite"],
  [3,"English","Vocabulary","What do you call words that sound the same but have different spellings and meanings, like \"two\" and \"too\"?","Homophones","Antonyms","Acronyms","Similes"],
  [3,"English","Figurative Language","Which literary device compares two things using \"like\" or \"as\"?","Simile","Metaphor","Alliteration","Onomatopoeia"],
  [3,"English","Spelling","Choose the correctly spelled word:","CALENDAR","CALENDER","CALANDAR","CALINDAR"],
  [3,"English","Grammar","Which word is a pronoun in: \"Maya gave her notebook to him\"?","Her (or him)","Maya","Notebook","Gave"],
  [3,"English","Reading","A book written by someone about their OWN life is called what?","Autobiography","Biography","Fable","Mystery"],
  [3,"English","Grammar","What is the plural of \"mouse\" (the animal)?","Mice","Mouses","Meese","Micen"],
  [3,"English","Figurative Language","\"Buzz\", \"splash\", and \"clang\" are examples of what sound-imitating device?","Onomatopoeia","Hyperbole","Personification","Irony"],
  [3,"English","Suffixes","What does the suffix \"-less\" mean in \"fearless\"?","Without","Full of","Capable of","Tiny"],
  [3,"Social Studies","Geography","Which imaginary line circles the middle of Earth halfway between the North and South Poles?","The Equator","Prime Meridian","Tropic of Cancer","Arctic Circle"],
  [3,"Social Studies","Geography","Which country has the largest land area in the world?","Russia","Canada","China","United States"],
  [3,"Social Studies","Geography","Which famous river flows northward through Egypt into the Mediterranean Sea?","Nile River","Amazon River","Yangtze River","Mississippi River"],
  [3,"Social Studies","History","Which Venetian merchant traveled along the Silk Road to China in the late 1200s?","Marco Polo","Christopher Columbus","Vasco da Gama","James Cook"],
  [3,"Social Studies","Civics","In a democracy, how do adult citizens normally choose their government leaders?","By voting in elections","By royal birthright","By winning sports games","By drawing straws"],
  [3,"Social Studies","Economics","What do we call trading goods or services directly without using money?","Barter","Taxation","Banking","Inflation"],
  [3,"Social Studies","Landmarks","In which country stands the ancient Taj Mahal?","India","Turkey","Morocco","Thailand"],
  [3,"Social Studies","U.S. History","Who was the very first President of the United States?","George Washington","Thomas Jefferson","Abraham Lincoln","John Adams"],
  [3,"Arts & Music","Art","Who painted the famous portrait \"Mona Lisa\"?","Leonardo da Vinci","Michelangelo","Raphael","Donatello"],
  [3,"Arts & Music","Music","How many strings does a standard acoustic guitar have?","6","4","5","8"],
  [3,"Arts & Music","Music","Which family of instruments includes the violin, cello, and harp?","String family","Percussion family","Brass family","Woodwind family"],
  [3,"Arts & Music","Art","What Japanese paper-folding art creates cranes and flowers without glue or scissors?","Origami","Calligraphy","Fresco","Mosaic"],
  [3,"Math","Division","What is the remainder when 29 is divided by 5?","4","3","2","1"],
  [3,"Math","Order","Which fraction is larger: 2/3 or 1/3?","2/3","1/3","They are equal","Neither"],
  [3,"Science","Habitats","Which cold treeless biome surrounds the Arctic Circle with permanently frozen subsoil?","Tundra","Savanna","Estuary","Chaparral"],
  [3,"English","Grammar","Identify the subject in the sentence: \"The curious puppy chased the red ball.\"","The curious puppy","chased","the red ball","curious"],
  [3,"Social Studies","Geography","Which continent is BOTH a country and an island continent?","Australia","Africa","Europe","Antarctica"],
  [3,"Arts & Music","Music","In the musical scale Do-Re-Mi-Fa-So-La-Ti-Do, how many distinct note names repeat?","7","5","8","10"],
  [4,"Math","Decimals","What decimal is equivalent to 3/4?","0.75","0.25","0.34","0.5"],
  [4,"Math","Angles","How many degrees are in a right angle?","90°","45°","180°","360°"],
  [4,"Math","Angles","What do you call an angle that measures LESS than 90 degrees?","Acute angle","Obtuse angle","Straight angle","Reflex angle"],
  [4,"Math","Factors","Which of these numbers is a PRIME number?","17","15","21","27"],
  [4,"Math","Multiplication","What is 15 × 12?","180","160","175","192"],
  [4,"Math","Fractions","What is 2/5 + 1/5?","3/5","3/10","2/10","4/5"],
  [4,"Math","Decimals","What is 4.6 + 2.75?","7.35","6.35","7.25","6.81"],
  [4,"Math","Geometry","How many degrees do the three interior angles of ANY triangle always add up to?","180°","90°","270°","360°"],
  [4,"Math","Roman Numerals","What number does the Roman numeral \"L\" represent?","50","10","100","500"],
  [4,"Math","Division","What is 144 ÷ 12?","12","11","13","14"],
  [4,"Science","Electricity","What kind of circuit provides only ONE path for electric current to flow?","Series circuit","Parallel circuit","Short circuit","Open circuit"],
  [4,"Science","Conductors","Which material is the best electrical conductor among these choices?","Copper wire","Rubber band","Wooden spoon","Glass jar"],
  [4,"Science","Space","Why does the Moon appear to change shape (phases) over a month?","We see different amounts of its sunlit half as it orbits Earth","Clouds block half of it each night","The Moon physically shrinks and grows","Earth’s shadow covers it every night"],
  [4,"Science","Geology","Which type of rock forms from cooled molten magma or lava?","Igneous rock","Sedimentary rock","Metamorphic rock","Fossil rock"],
  [4,"Science","Geology","Which mineral ranks 10 (the hardest natural mineral) on the Mohs hardness scale?","Diamond","Quartz","Talc","Topaz"],
  [4,"Science","Biology","What green organelle inside plant cells performs photosynthesis?","Chloroplast","Nucleus","Vacuole","Ribosome"],
  [4,"Science","Human Body","Which organ produces bile to help break down fats and cleans toxins from blood?","Liver","Spleen","Lung","Esophagus"],
  [4,"Science","Physics","Light bending as it passes from air into water (making a straw look bent) is called what?","Refraction","Reflection","Absorption","Diffraction"],
  [4,"Science","Sound","Why can sound NOT travel through outer space?","Space is a vacuum with no air or medium to vibrate","Space is too cold","Gravity stops sound waves","The Sun absorbs all noise"],
  [4,"Science","Weather","Which weather instrument measures atmospheric air pressure?","Barometer","Anemometer","Hygrometer","Rain gauge"],
  [4,"English","Figurative Language","\"The wind whispered secrets through the pine trees\" uses which figure of speech?","Personification","Simile","Alliteration","Idiom"],
  [4,"English","Figurative Language","\"Peter Piper picked a peck of pickled peppers\" is a famous example of what?","Alliteration","Metaphor","Onomatopoeia","Oxymoron"],
  [4,"English","Grammar","In the sentence \"Under the bridge swam the silver fish\", what is \"Under\"?","Preposition","Conjunction","Interjection","Adverb"],
  [4,"English","Vocabulary","What does the root \"bio\" mean in biology and biography?","Life","Book","Earth","Water"],
  [4,"English","Vocabulary","What does the root \"tele\" mean in telescope and telephone?","Far / Distant","Sound","Light","Tiny"],
  [4,"English","Grammar","Which conjunction belongs in: \"I wanted to play outside, ___ it started pouring rain\"?","but","or","because","nor"],
  [4,"English","Spelling","Choose the correctly spelled word:","NECESSARY","NECESARY","NECCESSARY","NECESSERY"],
  [4,"English","Literature","What do you call the main character who drives the story forward?","Protagonist","Antagonist","Narrator","Foil"],
  [4,"English","Idioms","What does the idiom \"break the ice\" mean?","Start a friendly conversation in a shy situation","Smash frozen water with a hammer","Cancel a winter trip","Make a cold drink"],
  [4,"English","Grammar","What is the plural of \"cactus\"?","Cacti (or cactuses)","Cactuseses","Cacten","Cactii"],
  [4,"Social Studies","Geography","Which mountain range separates Europe from Asia?","Ural Mountains","Andes Mountains","Alps","Himalayas"],
  [4,"Social Studies","Geography","Which mountain system is the longest continental mountain range in the world (along western South America)?","Andes Mountains","Rocky Mountains","Appalachians","Caucasus"],
  [4,"Social Studies","History","Which inventor perfected the movable-type printing press in Europe around 1440?","Johannes Gutenberg","Galileo Galilei","Isaac Newton","Thomas Edison"],
  [4,"Social Studies","History","Which explorer’s expedition (1519–1522) completed the first circumnavigation of the globe?","Ferdinand Magellan (completed by Elcano)","Vasco da Gama","Bartolomeu Dias","Amerigo Vespucci"],
  [4,"Social Studies","Geography","What is the capital city of Canada?","Ottawa","Toronto","Vancouver","Montreal"],
  [4,"Social Studies","Geography","What is the capital city of Australia?","Canberra","Sydney","Melbourne","Perth"],
  [4,"Social Studies","Civics","What are the three branches of a classic constitutional republic like the U.S. or Philippines?","Executive, Legislative, and Judicial","Military, Police, and Mayors","Banks, Schools, and Courts","Senate, Cabinet, and Press"],
  [4,"Social Studies","History","Which ancient Greek philosopher taught Alexander the Great and wrote about logic and biology?","Aristotle","Socrates","Homer","Archimedes"],
  [4,"Arts & Music","Music","Which Italian tempo term means \"slowly and broadly\"?","Largo / Adagio","Presto","Allegro","Vivace"],
  [4,"Arts & Music","Architecture","What ancient marble temple dedicated to Athena stands atop the Acropolis in Athens?","The Parthenon","The Colosseum","Pantheon","Hagia Sophia"],
  [4,"Arts & Music","Music","How many keys are on a standard full-size piano?","88","64","76","100"],
  [4,"Arts & Music","Art","Who painted the ceiling of the Sistine Chapel in Vatican City?","Michelangelo","Leonardo da Vinci","Rembrandt","Botticelli"],
  [4,"Math","Area","What is the area of a right triangle with base 10 cm and height 6 cm?","30 sq cm","60 sq cm","16 sq cm","15 sq cm"],
  [4,"Math","Word Problems","A jacket priced at ₱800 is 25% off. How much is the discount?","₱200","₱150","₱250","₱600"],
  [4,"Science","Space","How long does it take Earth to complete one full orbit around the Sun?","About 365.25 days (1 year)","24 hours","29.5 days","100 days"],
  [4,"English","Grammar","Which sentence uses \"their\" correctly?","They forgot their umbrellas.","Put the books over their.","Their going to the park.","Look at their is a bird."],
  [4,"Social Studies","Geography","Which narrow waterway connects the Mediterranean Sea to the Red Sea?","Suez Canal","Panama Canal","Strait of Gibraltar","Bosphorus"],
  [4,"Arts & Music","Colors","Colors directly across from each other on the color wheel (like blue and orange) are called what?","Complementary colors","Monochromatic colors","Analogous colors","Neutral tones"],
  [5,"Math","Order of Operations","Evaluate using PEMDAS: 6 + 4 × (8 - 3)","26","50","35","18"],
  [5,"Math","Fractions","What is 3/4 × 2/3 in simplest form?","1/2","6/12","5/7","2/3"],
  [5,"Math","Volume","What is the volume of a rectangular box measuring 5 cm × 4 cm × 3 cm?","60 cubic cm","12 cubic cm","47 cubic cm","30 cubic cm"],
  [5,"Math","Decimals","What is 0.4 × 0.5?","0.2","2.0","0.02","0.9"],
  [5,"Math","Percentages","What percentage is equal to 3/8?","37.5%","38%","25%","62.5%"],
  [5,"Math","Exponents","What is the value of 2^5 (2 to the 5th power)?","32","10","16","64"],
  [5,"Math","Coordinates","In which quadrant of the coordinate plane is the point (-4, 7)?","Quadrant II","Quadrant I","Quadrant III","Quadrant IV"],
  [5,"Math","Averages","What is the mean (average) of 12, 18, 20, and 30?","20","18","22","24"],
  [5,"Math","Divisibility","What is the Greatest Common Factor (GCF) of 24 and 36?","12","6","8","18"],
  [5,"Math","Algebra","If 3x + 7 = 22, what is the value of x?","5","3","7","15"],
  [5,"Science","Chemistry","What is the chemical symbol for Gold on the Periodic Table?","Au","Ag","Gd","Go"],
  [5,"Science","Chemistry","Which three subatomic particles make up a standard atom?","Protons, Neutrons, and Electrons","Photons, Quarks, and Ions","Molecules, Cells, and Atoms","Alpha, Beta, and Gamma"],
  [5,"Science","Physics","Which of Newton’s Laws states that an object in motion stays in motion unless acted on by a force?","First Law (Law of Inertia)","Second Law (F=ma)","Third Law (Action-Reaction)","Law of Universal Gravitation"],
  [5,"Science","Biology","Which organelle is known as the \"powerhouse of the cell\" because it generates ATP energy?","Mitochondrion","Golgi apparatus","Lysosome","Endoplasmic reticulum"],
  [5,"Science","Human Body","Which tiny air sacs inside the lungs transfer oxygen into the bloodstream?","Alveoli","Nephrons","Villi","Synapses"],
  [5,"Science","Chemistry","What is the chemical formula for common table salt?","NaCl","H2O","CO2","KCl"],
  [5,"Science","Astronomy","Approximately how long does light take to travel from the Sun to Earth?","About 8 minutes 20 seconds","1 second","24 hours","1 year"],
  [5,"Science","Biology","Which blood cells fight off infections and diseases inside your body?","White blood cells (Leukocytes)","Red blood cells","Platelets","Plasma lipids"],
  [5,"Science","Earth Science","Which layer of Earth’s atmosphere contains the protective ozone layer?","Stratosphere","Troposphere","Mesosphere","Thermosphere"],
  [5,"Science","Chemistry","At standard sea-level pressure, at what temperature Celsius does pure water boil?","100°C","0°C","50°C","212°C"],
  [5,"English","Grammar","Identify the dependent clause in: \"Although it was raining, we finished the match.\"","Although it was raining","we finished the match","finished the match","it was"],
  [5,"English","Figurative Language","\"I have told you a million times to clean your desk!\" is an example of what?","Hyperbole","Understatement","Allusion","Oxymoron"],
  [5,"English","Literature","Which English playwright wrote \"Romeo and Juliet\", \"Hamlet\", and \"Macbeth\"?","William Shakespeare","Charles Dickens","Jane Austen","Christopher Marlowe"],
  [5,"English","Vocabulary","What does the Greek root \"chron\" mean in chronological and synchronize?","Time","Color","Sound","Place"],
  [5,"English","Grammar","What is the active-voice version of: \"The winning goal was scored by Elena\"?","Elena scored the winning goal.","The goal scored Elena.","Elena was scored by the goal.","Scoring happened to Elena."],
  [5,"English","Spelling","Choose the correctly spelled word:","ACCOMMODATE","ACOMMODATE","ACCOMODATE","ACOMODATE"],
  [5,"English","Punctuation","Which punctuation mark joins two closely related independent clauses without a conjunction?","Semicolon (;)","Comma (,)","Hyphen (-)","Apostrophe (’)"],
  [5,"English","Literature","In storytelling, what is the moment of highest tension and turning point called?","Climax","Exposition","Resolution","Foreshadowing"],
  [5,"English","Vocabulary","What word describes a mild word substituted for a harsh one, like \"passed away\" for \"died\"?","Euphemism","Oxymoron","Paradox","Satire"],
  [5,"English","Grammar","Which sentence uses \"whom\" properly?","To whom did you give the ticket?","Whom is knocking at the door?","Whom won the spelling bee?","I know whom took my pen."],
  [5,"Social Studies","World History","In which century did the European Renaissance begin in Florence, Italy?","14th century (1300s)","10th century","18th century","19th century"],
  [5,"Social Studies","World History","What landmark 1215 English charter first limited the absolute power of the king under the law?","Magna Carta","Bill of Rights 1689","Treaty of Versailles","Hammurabi Code"],
  [5,"Social Studies","Geography","Which is the smallest independent country in the world by both area and population?","Vatican City","Monaco","San Marino","Malta"],
  [5,"Social Studies","History","In what year did Neil Armstrong first walk on the Moon aboard Apollo 11?","1969","1959","1975","1961"],
  [5,"Social Studies","Geography","Which country is home to the ancient Incan citadel of Machu Picchu?","Peru","Mexico","Chile","Colombia"],
  [5,"Social Studies","History","Which ancient Mesoamerican civilization built Tenochtitlan on an island in Lake Texcoco?","The Aztecs","The Maya","The Inca","The Olmec"],
  [5,"Social Studies","Economics","What happens when demand for a popular item rises sharply while supply stays fixed?","The price tends to rise","The price drops to zero","Supply doubles overnight","Inflation becomes negative"],
  [5,"Social Studies","Geography","Which African river is the second-longest on the continent and crosses the Equator twice?","Congo River","Zambezi River","Niger River","Orange River"],
  [5,"Arts & Music","Music","Which deaf German composer wrote Symphony No. 9 (\"Ode to Joy\") and \"Fur Elise\"?","Ludwig van Beethoven","Wolfgang Amadeus Mozart","Johann Sebastian Bach","Frederic Chopin"],
  [5,"Arts & Music","Art","Which 20th-century Spanish co-founder of Cubism painted the anti-war masterpiece \"Guernica\"?","Pablo Picasso","Salvador Dali","Joan Miro","Diego Velazquez"],
  [5,"Arts & Music","Music","In a 4/4 time signature, how many beats does a dotted half note receive?","3 beats","2 beats","4 beats","1.5 beats"],
  [5,"Arts & Music","Art","What architectural feature allows Gothic cathedrals like Notre-Dame to support tall stained-glass walls?","Flying buttresses","Doric columns","Geodesic domes","Adobe lintels"],
  [5,"Math","Ratios","If a recipe uses 2 cups of sugar for 5 cups of flour, how much sugar is needed for 15 cups of flour?","6 cups","4 cups","7.5 cups","10 cups"],
  [5,"Math","Primes","What is the prime factorization of 60?","2 × 2 × 3 × 5","2 × 3 × 10","4 × 15","2 × 5 × 6"],
  [5,"Science","Chemistry","What is the most abundant gas in Earth’s atmosphere (~78%)?","Nitrogen","Oxygen","Carbon dioxide","Argon"],
  [5,"English","Grammar","What literary term describes hints early in a story about events that happen later?","Foreshadowing","Flashback","Soliloquy","Anaphora"],
  [5,"Social Studies","History","Which Empress of India and Queen of the United Kingdom reigned for 63 years during the 1800s?","Queen Victoria","Queen Elizabeth I","Catherine the Great","Maria Theresa"],
  [5,"Arts & Music","Music","Who composed \"The Four Seasons\" violin concertos during the Baroque era?","Antonio Vivaldi","George Frideric Handel","Joseph Haydn","Claude Debussy"],
  [6,"Math","Algebra","Solve for x: 5(x - 3) = 2x + 12","x = 9","x = 7","x = 5","x = 11"],
  [6,"Math","Geometry","A right triangle has legs of length 9 cm and 12 cm. What is the length of its hypotenuse?","15 cm","21 cm","14 cm","18 cm"],
  [6,"Math","Probability","If you roll two fair 6-sided dice, what is the probability that their sum is 7?","1/6","1/12","5/36","7/36"],
  [6,"Math","Number Theory","What is the Least Common Multiple (LCM) of 12, 18, and 30?","180","90","360","60"],
  [6,"Math","Percentages","A shirt increases in price by 20%, then goes on sale for 20% off the new price. How does the final price compare to the original?","4% lower than the original","Exactly the same","4% higher than the original","2% lower"],
  [6,"Math","Circles","Using π ≈ 3.14, what is the area of a circle with radius 10 cm?","314 sq cm","62.8 sq cm","31.4 sq cm","157 sq cm"],
  [6,"Math","Sequences","In the Fibonacci sequence 1, 1, 2, 3, 5, 8, 13, 21, ___, what is the 10th term?","55","34","42","44"],
  [6,"Math","Exponents","Simplify: (3^4 × 3^2) ÷ 3^3","27 (3^3)","9 (3^2)","81 (3^4)","243 (3^5)"],
  [6,"Math","Ratios","If it takes 6 painters 8 days to paint a school, how many days would 4 painters take at the same rate?","12 days","5.3 days","10 days","16 days"],
  [6,"Math","Combinatorics","In how many distinct ways can 5 contestants stand in a row on stage?","120","25","60","720"],
  [6,"Science","Chemistry","What is the atomic number of Carbon, meaning how many protons are in its nucleus?","6","12","8","14"],
  [6,"Science","Physics","According to Ohm’s Law (V = I × R), what current flows through a 12-ohm resistor connected to a 36-volt battery?","3 Amperes","432 Amperes","0.33 Amperes","24 Amperes"],
  [6,"Science","Biology","During cell division, which process produces four genetically distinct haploid gametes (sperm or egg)?","Meiosis","Mitosis","Binary fission","Osmosis"],
  [6,"Science","Genetics","In DNA base pairing, Adenine (A) always pairs with Thymine (T), and Cytosine (C) always pairs with what?","Guanine (G)","Uracil (U)","Lysine (K)","Valine (V)"],
  [6,"Science","Astronomy","What is the name of the supermassive black hole at the center of our Milky Way galaxy?","Sagittarius A*","Cygnus X-1","M87*","Andromeda Core"],
  [6,"Science","Chemistry","Which noble gas has atomic number 10 and glows bright reddish-orange in high-voltage signs?","Neon","Argon","Helium","Xenon"],
  [6,"Science","Physics","What is the approximate speed of light in a vacuum?","300,000 km/s (3 × 10^8 m/s)","343 m/s","150,000 km/s","1,080 km/h"],
  [6,"Science","Biology","Who proposed the theory of evolution by natural selection in \"On the Origin of Species\" (1859)?","Charles Darwin","Louis Pasteur","Gregor Mendel","Rosalind Franklin"],
  [6,"Science","Chemistry","Which solution has a 100 times higher hydrogen ion (H+) concentration than a solution at pH 5?","pH 3","pH 7","pH 4","pH 2.5"],
  [6,"Science","Physics","Which Scottish physicist unified electricity and magnetism into four famous electromagnetic equations?","James Clerk Maxwell","Michael Faraday","Heinrich Hertz","Niels Bohr"],
  [6,"English","Grammar","Which grammatical mood expresses a hypothetical wish contrary to fact, as in \"If I were a bird...\"?","Subjunctive mood","Imperative mood","Indicative mood","Interrogative mood"],
  [6,"English","Rhetoric","In classical rhetoric, appealing to the speaker’s credibility and moral character is called what?","Ethos","Pathos","Logos","Kairos"],
  [6,"English","Literature","Which dystopian novel by George Orwell introduced the concepts \"Big Brother\" and \"Thoughtcrime\"?","1984","Brave New World","Fahrenheit 451","Animal Farm"],
  [6,"English","Figures of Speech","\"Parting is such sweet sorrow\" and \"deafening silence\" are classic examples of what device?","Oxymoron","Euphemism","Synecdoche","Metonymy"],
  [6,"English","Figures of Speech","\"All hands on deck\" (using \"hands\" to mean whole sailors) is an example of what trope?","Synecdoche","Simile","Anaphora","Litotes"],
  [6,"English","Vocabulary","What does the word \"ubiquitous\" mean?","Present or found everywhere at once","Extremely rare and hidden","Bitterly sarcastic","Quickly forgotten"],
  [6,"English","Spelling","Choose the correctly spelled word:","CONSCIENTIOUS","CONSIENTIOUS","CONSCIENCIOUS","CONSCEINTIOUS"],
  [6,"English","Literature","Who wrote the classic epic poems \"The Iliad\" and \"The Odyssey\"?","Homer","Virgil","Sophocles","Euripides"],
  [6,"English","Grammar","In \"Swimming in the lake refreshes me\", what grammatical role does \"Swimming in the lake\" serve?","Gerund phrase (acting as noun subject)","Participle modifier","Infinitive clause","Appositive"],
  [6,"English","Literature","Which Nobel Prize-winning author wrote \"One Hundred Years of Solitude\"?","Gabriel Garcia Marquez","Jorge Luis Borges","Mario Vargas Llosa","Pablo Neruda"],
  [6,"Social Studies","World History","Which 1648 treaties ended the Thirty Years’ War and established modern sovereign state borders in Europe?","Peace of Westphalia","Congress of Vienna","Treaty of Utrecht","Edict of Nantes"],
  [6,"Social Studies","World History","Which 14th-century scholar and traveler from Tangier dictated the \"Rihla\" chronicling 117,000 km across Africa and Asia?","Ibn Battuta","Al-Idrisi","Zheng He","Mansa Musa"],
  [6,"Social Studies","Geography","Which landlocked South American country has two capitals: Sucre (constitutional) and La Paz (seat of government)?","Bolivia","Paraguay","Ecuador","Uruguay"],
  [6,"Social Studies","Economics","What macroeconomic index measures a country’s income inequality from 0 (perfect equality) to 1 (or 100)?","Gini Coefficient","Consumer Price Index","Purchasing Power Parity","Phillips Curve"],
  [6,"Social Studies","World History","In which year did the Fall of Constantinople to Ottoman Sultan Mehmed II occur?","1453","1204","1492","1517"],
  [6,"Social Studies","Geography","Which is the deepest lake in the world, holding roughly 20% of Earth’s unfrozen surface freshwater?","Lake Baikal","Lake Tanganyika","Lake Superior","Caspian Sea"],
  [6,"Social Studies","World History","Who was the 14th-century ruler of the Mali Empire whose lavish pilgrimage to Mecca in 1324 famously depressed gold prices in Cairo?","Mansa Musa","Sundiata Keita","Askia Muhammad","Haile Selassie"],
  [6,"Social Studies","Civics","Which 1948 document adopted in Paris begins: \"All human beings are born free and equal in dignity and rights\"?","Universal Declaration of Human Rights","Geneva Conventions","Atlantic Charter","Kyoto Protocol"],
  [6,"Arts & Music","Music","How many symphonies did Wolfgang Amadeus Mozart officially number in his symphonic catalog?","41 symphonies","9 symphonies","104 symphonies","15 symphonies"],
  [6,"Arts & Music","Art","Which Dutch Baroque master painted \"The Night Watch\" using dramatic chiaroscuro lighting?","Rembrandt van Rijn","Johannes Vermeer","Peter Paul Rubens","Frans Hals"],
  [6,"Arts & Music","Music","Which interval of 6 half-steps (augmented 4th / diminished 5th) was nicknamed \"diabolus in musica\" in medieval theory?","Tritone","Perfect Fifth","Major Third","Octave"],
  [6,"Arts & Music","Architecture","Which Japanese Pritzker Prize-winning architect is famous for minimalist poured-in-place concrete like the \"Church of the Light\"?","Tadao Ando","Kenzo Tange","Kengo Kuma","Toyo Ito"],
  [6,"Math","Statistics","If a dataset has numbers {4, 7, 7, 9, 13}, what is its median?","7","8","9","6.5"],
  [6,"Math","Coordinate Geometry","What is the slope of the line passing through points (2, 3) and (6, 15)?","3","2","4","1/3"],
  [6,"Science","Chemistry","What is Avogadro’s number (particles per mole) approximately equal to?","6.022 × 10^23","3.14 × 10^8","9.81 × 10^2","1.60 × 10^-19"],
  [6,"English","Etymology","Which word comes from the Greek roots meaning \"rule by the best/nobility\"?","Aristocracy","Plutocracy","Bureaucracy","Theocracy"],
  [6,"Social Studies","Geography","Which country spans the most time zones when including all its overseas territories (12 total)?","France","Russia","United States","United Kingdom"],
  [6,"Arts & Music","Music","Who composed the groundbreaking 1913 ballet \"The Rite of Spring\" whose dissonant premiere caused an uproar in Paris?","Igor Stravinsky","Claude Debussy","Sergei Rachmaninoff","Maurice Ravel"],
];

export const SMARTER_5TH_QUESTIONS: Smarter5thQuestion[] = RAW_CLASSROOM.map(
  ([grade, subjectGroup, subCategory, question, correctAnswer, d1, d2, d3], idx) => ({
    id: `sm5_g${grade}_${idx + 1}`,
    grade,
    subjectGroup,
    subCategory,
    question,
    options: [correctAnswer, d1, d2, d3],
    correctAnswer,
  })
);

export const SMARTER_5TH_PACK_META: Record<
  Smarter5thPack,
  {
    title: string;
    shortLabel: string;
    questionCount: number;
    categoryCount: number;
    description: string;
  }
> = {
  classroom: {
    title: 'Classic Classroom Challenge',
    shortLabel: 'Classroom',
    questionCount: SMARTER_5TH_QUESTIONS.length,
    categoryCount: new Set(SMARTER_5TH_QUESTIONS.map((q) => q.subCategory)).size,
    description:
      'Grade-by-grade elementary & 6th grade bonus questions across Math, Science, English, Social Studies, and Arts.',
  },
  agriculture: {
    title: 'Agriculture & Farming Challenge',
    shortLabel: 'Agriculture',
    questionCount: SMARTER_AGRICULTURE_QUESTIONS.length,
    categoryCount: new Set(SMARTER_AGRICULTURE_QUESTIONS.map((q) => q.subCategory)).size,
    description:
      'From basic farm animals and crops in Grade 1 up to RuBisCO, soil matric potential, and crop genomics in Grade 6.',
  },
  philippines: {
    title: 'Philippines Heritage & History',
    shortLabel: 'Philippines',
    questionCount: SMARTER_PHILIPPINES_QUESTIONS.length,
    categoryCount: new Set(SMARTER_PHILIPPINES_QUESTIONS.map((q) => q.subCategory)).size,
    description:
      'From national symbols and geography in Grade 1 up to pre-colonial inscriptions, heroes, and landmark laws in Grade 6.',
  },
  ph_politics: {
    title: 'Philippine Politics & Civics',
    shortLabel: 'PH Politics',
    questionCount: SMARTER_PH_POLITICS_QUESTIONS.length,
    categoryCount: new Set(SMARTER_PH_POLITICS_QUESTIONS.map((q) => q.subCategory)).size,
    description:
      'Barangays and elections in Grade 1 through the 1987 Constitution, impeachment rules, writs, and landmark laws in Grade 6.',
  },
  opm_music: {
    title: 'OPM & Philippine Music',
    shortLabel: 'OPM',
    questionCount: SMARTER_OPM_QUESTIONS.length,
    categoryCount: new Set(SMARTER_OPM_QUESTIONS.map((q) => q.subCategory)).size,
    description:
      'Folk songs, BINI, and SB19 in Grade 1 up to Manila Sound, Pinoy Rock legends, National Artists, and music history in Grade 6.',
  },
  anime_pop: {
    title: 'Anime, Celebrities & Pop Culture',
    shortLabel: 'Anime & Pop',
    questionCount: SMARTER_ANIME_CELEB_QUESTIONS.length,
    categoryCount: new Set(SMARTER_ANIME_CELEB_QUESTIONS.map((q) => q.subCategory)).size,
    description:
      'Iconic anime heroes, Hollywood stars, and PH showbiz icons scaling from Grade 1 favorites to deep studio and cinema cuts.',
  },
  world_travel: {
    title: 'World Travel & Destinations',
    shortLabel: 'Travel',
    questionCount: SMARTER_TRAVEL_QUESTIONS.length,
    categoryCount: new Set(SMARTER_TRAVEL_QUESTIONS.map((q) => q.subCategory)).size,
    description:
      'Capitals, landmarks, Philippine islands, currencies, cuisines, and airport IATA codes across Grades 1 to 6.',
  },
};

export function getQuestionsForSmarter5thPack(pack: Smarter5thPack): Smarter5thQuestion[] {
  if (pack === 'agriculture') return SMARTER_AGRICULTURE_QUESTIONS;
  if (pack === 'philippines') return SMARTER_PHILIPPINES_QUESTIONS;
  if (pack === 'ph_politics') return SMARTER_PH_POLITICS_QUESTIONS;
  if (pack === 'opm_music') return SMARTER_OPM_QUESTIONS;
  if (pack === 'anime_pop') return SMARTER_ANIME_CELEB_QUESTIONS;
  if (pack === 'world_travel') return SMARTER_TRAVEL_QUESTIONS;
  return SMARTER_5TH_QUESTIONS;
}

export function getSubCategoryMapForPack(pack: Smarter5thPack): Record<string, string> {
  const pool = getQuestionsForSmarter5thPack(pack);
  const map: Record<string, string> = {};
  for (const q of pool) {
    if (!map[q.subCategory]) map[q.subCategory] = q.subjectGroup;
  }
  return map;
}

function shuffleArray<T>(arr: T[]): T[] {
  const copy = [...arr];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

export function pickFourCategoryVoteQuestions(
  pool: Smarter5thQuestion[],
  grade: 1 | 2 | 3 | 4 | 5 | 6,
  usedQuestionIds: Set<string>,
  usedSubCatsInGrade: Set<string>,
  fallbackPackPool: Smarter5thQuestion[] = SMARTER_5TH_QUESTIONS
): Smarter5thQuestion[] {
  const merged = pool.length > 0 ? pool : fallbackPackPool;
  const gradePool = merged.filter((q) => q.grade === grade);
  const sourcePool = gradePool.length > 0 ? gradePool : fallbackPackPool.filter((q) => q.grade === grade);

  const picked: Smarter5thQuestion[] = [];
  const chosenIds = new Set<string>();
  const chosenSubCats = new Set<string>();

  const tryPick = (candidates: Smarter5thQuestion[], enforceFreshSubCat: boolean) => {
    for (const q of shuffleArray(candidates)) {
      if (picked.length >= 4) break;
      if (chosenIds.has(q.id)) continue;
      if (enforceFreshSubCat && (usedSubCatsInGrade.has(q.subCategory) || chosenSubCats.has(q.subCategory))) {
        continue;
      }
      picked.push(q);
      chosenIds.add(q.id);
      chosenSubCats.add(q.subCategory);
    }
  };

  tryPick(sourcePool.filter((q) => !usedQuestionIds.has(q.id)), true);
  if (picked.length < 4) {
    tryPick(sourcePool.filter((q) => !usedQuestionIds.has(q.id)), false);
  }
  if (picked.length < 4) {
    tryPick(sourcePool, false);
  }
  return picked.slice(0, 4);
}
