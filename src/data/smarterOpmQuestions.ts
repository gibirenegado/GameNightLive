import type { Smarter5thQuestion } from './smarterThan5thGraderQuestions.ts';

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

const RAW_OPM: TupleQ[] = [
  // Grade 1 — Everyday Pinoy Songs & Basics
  [1,"OPM Basics","Acronyms","What does OPM stand for in Philippine music?","Original Pilipino Music","Old Pop Melodies","Official Party Mix","Outdoor Piano Music"],
  [1,"Kundiman & Folk","Folk Songs","Which classic Filipino folk song begins with \"Bahay kubo, kahit munti\"?","Bahay Kubo","Sitsiritsit","Magtanim Ay Di Biro","Atin Cu Pung Singsing"],
  [1,"Kundiman & Folk","Folk Songs","Which playful Filipino folk song mentions \"Papaya\" falling from a tree?","Leron Leron Sinta","Paruparong Bukid","Dandansoy","Manang Biday"],
  [1,"P-Pop & Modern Hits","Viral Hits","Which hit song by P-Pop girl group BINI celebrates wearing matching bright outfits and loving sunny vibes?","Pantropiko","Raining in Manila","Tadhana","Huling El Bimbo"],
  [1,"OPM Legends","Iconic Singers","Who is famously called the \"Songbird\" of the Philippines?","Regine Velasquez","Sarah Geronimo","Lea Salonga","Yeng Constantino"],
  [1,"OPM Legends","Iconic Singers","Which Filipino singer is dubbed the \"Popstar Royalty\"?","Sarah Geronimo","Regine Velasquez","Moira Dela Torre","Morissette"],
  [1,"P-Pop & Modern Hits","Viral Hits","Which P-Pop boy group sings the global hit \"GENTO\"?","SB19","BGYO","ALAMAT","BINI"],
  [1,"Classic Pinoy Rock","Iconic Bands","Which legendary Filipino band recorded \"Ang Huling El Bimbo\" and \"With a Smile\"?","Eraserheads","Parokya ni Edgar","Kamikazee","Ben&Ben"],
  [1,"Soundtracks & Holiday","Christmas Classics","Which veteran Filipino singer-songwriter is called the \"King of Philippine Christmas Carols\"?","Jose Mari Chan","Gary Valenciano","Martin Nievera","Ogie Alcasid"],
  [1,"Soundtracks & Holiday","Christmas Classics","Which timeless Jose Mari Chan song greets listeners with \"Whenever I see girls and boys selling lanterns on the street\"?","Christmas in Our Hearts","A Perfect Christmas","Pasko Na Sinta Ko","Kumukutikutitap"],

  // Grade 2 — Beloved Artists, Bands & Genres
  [2,"OPM Legends","Iconic Singers","Who is affectionately known as \"Mr. Pure Energy\" for his high-energy dance performances?","Gary Valenciano","Martin Nievera","Piolo Pascual","Bamboo"],
  [2,"OPM Legends","Iconic Singers","Who is known as the \"Concert King\" of the Philippines?","Martin Nievera","Jose Mari Chan","Basil Valdez","Ogie Alcasid"],
  [2,"OPM Legends","Iconic Singers","Which Filipina vocalist voiced the singing parts of Disney’s Jasmine and Mulan?","Lea Salonga","Regine Velasquez","KZ Tandingan","Jona"],
  [2,"Classic Pinoy Rock","Iconic Bands","Which iconic OPM band fronts \"Harana,\" \"Your Song,\" and \"Bagsakan\"?","Parokya ni Edgar","Rivermaya","Sponge Cola","Callalily"],
  [2,"P-Pop & Modern Hits","Indie & Folk-Pop","Which nine-piece Filipino folk-pop band performs \"Leaves,\" \"Kathang Isip,\" and \"Araw-Araw\"?","Ben&Ben","IV of Spades","Cup of Joe","Lola Amour"],
  [2,"P-Pop & Modern Hits","Indie & Folk-Pop","Which band had a massive 2023 hit with \"Raining in Manila\"?","Lola Amour","Ben&Ben","Sunkissed Lola","Dilaw"],
  [2,"P-Pop & Modern Hits","Viral Hits","Which breakout BINI single tells someone to slow down because \"Buhay ay ’di karera\"?","Karera","Salamin, Salamin","Lagi","Strings"],
  [2,"Classic Pinoy Rock","Iconic Bands","Which band fronted originally by Bamboo Mañalac sang \"214\" and \"Himala\"?","Rivermaya","Eraserheads","Itchyworms","Hale"],
  [2,"OPM Legends","Balladeers","Which Filipino singer-songwriter penned \"Paubaya\" and \"Malaya\"?","Moira Dela Torre","Yeng Constantino","Angeline Quinto","Kyla"],
  [2,"P-Pop & Modern Hits","Viral Hits","Which OPM hit by Yeng Constantino celebrates joyful love with \"Hawak kamay\" or \"Salamat\"?","Hawak Kamay","Torete","Kundiman","Sana"],

  // Grade 3 — Band Frontmen, Albums & Soundtracks
  [3,"Classic Pinoy Rock","Iconic Bands","Who was the lead vocalist and primary songwriter of the Eraserheads?","Ely Buendia","Chito Miranda","Rico Blanco","Ebe Dancel"],
  [3,"Classic Pinoy Rock","Iconic Bands","Which Filipino rock band released the soaring ballad \"Torete\"?","Moonstar88","Sugarfree","6cyclemind","Urbandub"],
  [3,"Classic Pinoy Rock","Iconic Bands","Who served as the beloved frontman of Sugarfree, singing \"Hari ng Sablay\" and \"Burnout\"?","Ebe Dancel","Ely Buendia","Raimund Marasigan","Jay Contreras"],
  [3,"OPM Legends","Rappers & Hip-Hop","Who is widely hailed as the \"Master Rapper\" of the Philippines who sang \"Mga Kababayan\"?","Francis Magalona","Gloc-9","Andrew E.","Shanti Dope"],
  [3,"OPM Legends","Rappers & Hip-Hop","Which rapid-fire Filipino rapper recorded \"Sirena,\" \"Upuan,\" and \"Bagsakan\"?","Gloc-9","Flow G","Hev Abi","Loonie"],
  [3,"P-Pop & Modern Hits","Viral Hits","Which retro-disco quartet broke records with the funk single \"Mundo\"?","IV of Spades","Ben&Ben","The Juans","Magnus Haven"],
  [3,"P-Pop & Modern Hits","Viral Hits","Which Baguio-based band recorded \"Multo\" and \"Tingin\"?","Cup of Joe","Lola Amour","Sunkissed Lola","Nobita"],
  [3,"OPM Legends","Iconic Singers","Which Filipino theater diva won the Tony Award for originating the lead role of Kim in \"Miss Saigon\"?","Lea Salonga","Regine Velasquez","Lani Misalucha","Zsa Zsa Padilla"],
  [3,"Kundiman & Folk","Regional Songs","Which classic Ilocano folk song begins with \"Manang Biday, ilukatmo man\"?","Manang Biday","Atin Cu Pung Singsing","Dandansoy","Leron Leron Sinta"],
  [3,"Soundtracks & Holiday","Film Songs","Which hit song by Up Dharma Down became an iconic hugot anthem in the film \"That Thing Called Tadhana\"?","Tadhana","Oo","Indak","Pagtingin"],

  // Grade 4 — Iconic Composers, Manila Sound & Awards
  [4,"OPM Legends","National Artists","Which National Artist for Music composed \"Kay Ganda ng Ating Musika\" and \"Da Coconut Nut\"?","Ryan Cayabyab","George Canseco","Willy Cruz","Lucio San Pedro"],
  [4,"OPM Legends","Manila Sound","Which upbeat 1970s band defined the Manila Sound with \"Awitin Mo at Isasayaw Ko\" and \"Bongga Ka Day\"?","VST & Co.","Hotdog","Cinderella","Apo Hiking Society"],
  [4,"OPM Legends","Manila Sound","Which classic Manila Sound band recorded \"Manila,\" \"Annie Batungbakal,\" and \"Pers Lab\"?","Hotdog","VST & Co.","Hagibis","Sampaguita"],
  [4,"OPM Legends","Classic Trios","Who are the three members of the legendary OPM group Apo Hiking Society?","Jim Paredes, Danny Javier, and Boboy Garrovillo","Ely, Buddy, and Raimund","Gary, Martin, and Ogie","Rico, Bamboo, and Mark"],
  [4,"Classic Pinoy Rock","Iconic Bands","Which iconic Pinoy rock band from the 1970s led by Pepe Smith sang \"Himig Natin\"?","Juan de la Cruz Band","Asin","Maria Cafra","Sampaguita"],
  [4,"Kundiman & Folk","Folk Rock","Which pioneering Pinoy folk-rock group recorded \"Masdan Mo ang Kapaligiran\" and \"Balita\"?","Asin","Juan de la Cruz Band","Itchyworms","Parokya ni Edgar"],
  [4,"OPM Legends","Songwriters","Who wrote the unforgettable ballad \"Kahit Maputi Na ang Buhok Ko\"?","Rey Valera","Ogie Alcasid","Louie Ocampo","Jose Mari Chan"],
  [4,"Soundtracks & Holiday","Awards","What is the Philippines’ premier music industry award ceremony established by PARI, equivalent to the Grammys?","Awit Awards","FAMAS Awards","PMPC Star Awards","MMFF Awards"],
  [4,"P-Pop & Modern Hits","Breakout Tracks","Which Zack Tabudlo hit single became one of the first OPM songs to top global viral charts and surpass 200M Spotify streams?","Binibini","Pano","Habang Buhay","Asan Ka Na Ba"],
  [4,"P-Pop & Modern Hits","Breakout Tracks","Which 2022–2023 anthem by Adie captured hearts with the opening line \"Oh, giliw, naririnig mo ba\"?","Mahika","Paraluman","Tahanan","Dungka"],

  // Grade 5 — Deeper OPM History, Composers & Labels
  [5,"OPM Legends","National Artists","Which National Artist composed the haunting lullaby \"Sa Ugoy ng Duyan\"?","Lucio San Pedro (with Levi Celerio)","Ryan Cayabyab","Nicanor Abelardo","Francisco Santiago"],
  [5,"OPM Legends","National Artists","Which Filipino lyricist held a Guinness World Record for making music by blowing on a leaf and wrote over 4,000 songs?","Levi Celerio","George Canseco","Ernani Cuenco","Felipe Padilla de Leon"],
  [5,"OPM Legends","Balladeers","Who wrote \"Bayan Ko\"’s iconic Filipino lyrics adapted from Jose Corazon de Jesus’s poem?","Jose Corazon de Jesus (music by Constancio de Guzman)","Nicanor Abelardo","Julian Felipe","Antonio Molina"],
  [5,"Kundiman & Folk","Classic Composers","Who is honored as the \"Father of the Kundiman Art Song\" who composed \"Pilipinas Kong Mahal\"?","Francisco Santiago","Julian Felipe","Lucio San Pedro","Felipe Buencamino"],
  [5,"Kundiman & Folk","Classic Composers","Which Bulacan-born composer wrote the beloved kundiman \"Nasaan Ka Irog\" and \"Mutya ng Pasig\"?","Nicanor Abelardo","Antonio Buenaventura","Francisco Santiago","Ernani Cuenco"],
  [5,"Classic Pinoy Rock","Iconic Bands","Which Filipino rock band released the influential debut album \"Ultraelectromagneticpop!\" in 1993?","Eraserheads","Rivermaya","Wolfgang","Razorback"],
  [5,"Classic Pinoy Rock","Iconic Bands","Which iconic 1990s alternative rock band led by Basti Artadi recorded \"Halik ni Hudas\"?","Wolfgang","Slapshock","Greyhoundz","Urbandub"],
  [5,"OPM Legends","Songwriters","Who composed the classic Filipino film ballad \"Bituing Walang Ningning\" made famous by Sharon Cuneta?","Willy Cruz","Rey Valera","Louie Ocampo","Ogie Alcasid"],
  [5,"P-Pop & Modern Hits","Songwriting","Which member of SB19 is the primary songwriter and creative producer behind \"MAPA\" and \"GENTO\"?","Pablo (John Paulo Nase)","Stell","Ken","Josh"],
  [5,"OPM Legends","Vocal Powerhouses","Which classic Filipina jukebox queen popularized the 1979 hit \"Tukso\"?","Eva Eugenio","Imelda Papin","Claire dela Fuente","Pilita Corrales"],

  // Grade 6 — Musicology, Historic Firsts & Deep Cuts
  [6,"Kundiman & Folk","Classic Composers","In what year did Julian Felipe compose the melody of the Philippine national march \"Marcha Nacional Filipina\"?","1898","1896","1901","1935"],
  [6,"OPM Legends","Historic Firsts","What was the name of the 1978 Metropop Music Festival winning song composed by Ryan Cayabyab and sung by Hajji Alejandro?","Kay Ganda ng Ating Musika","Anak","Akin Ka Na Lang","Sana Maulit Muli"],
  [6,"OPM Legends","Global Hits","In what year did Freddie Aguilar’s \"Anak\" become a finalist at the inaugural Metropop Song Festival before turning into a worldwide hit?","1978","1974","1982","1986"],
  [6,"OPM Legends","Manila Sound","Which group originally coined the Manila Sound anthem \"Ikaw ang Miss Universe ng Buhay Ko\"?","Hotdog","VST & Co.","Cinderella","Boyfriends"],
  [6,"Classic Pinoy Rock","Underground Scene","Which iconic Quezon City music venue launched Eraserheads, Rivermaya, Wolfgang, and Yano in the early 1990s?","Club Dredd","Music Museum","Araneta Coliseum","Metrowalk"],
  [6,"Soundtracks & Holiday","Music Organizations","What does PARI stand for, the organization that certifies Gold and Platinum OPM albums in the Philippines?","Philippine Association of the Record Industry","Philippine Artists and Radio Institute","Performing Arts Rights Incorporated","Philippine Audio Recording Initiative"],
  [6,"OPM Legends","National Artists","Who was the first Filipino composer ever named National Artist for Music (in 1973)?","Antonio J. Molina","Lucio San Pedro","Nicanor Abelardo","Ryan Cayabyab"],
  [6,"P-Pop & Modern Hits","Multilingual P-Pop","Which P-Pop boy group intentionally incorporates Tagalog, Ilocano, Kapampangan, Bicolano, Waray, Hiligaynon, and Bisaya lyrics?","ALAMAT","SB19","BGYO","HORI7ON"],
  [6,"Classic Pinoy Rock","Historic Bands","Which Cebu-based rock band wrote \"First of Summer\" and became one of the defining Visayan alt-rock acts of the 2000s?","Urbandub","Franco","Faspitch","Cueshé"],
  [6,"Soundtracks & Holiday","Global Recognition","Which Filipino composer wrote the international hit \"Tell Me\" popularized by Joey Albert, and \"Kailangan Kita\"?","Louie Ocampo","Ogie Alcasid","Vehnee Saturno","Tito Sotto"],
];

export const SMARTER_OPM_QUESTIONS: Smarter5thQuestion[] = RAW_OPM.map(
  ([grade, subjectGroup, subCategory, question, correctAnswer, d1, d2, d3], idx) => ({
    id: `opm_g${grade}_${idx + 1}`,
    grade,
    subjectGroup,
    subCategory,
    question,
    options: [correctAnswer, d1, d2, d3],
    correctAnswer,
  })
);
