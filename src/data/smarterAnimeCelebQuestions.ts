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

const RAW_ANIME_CELEB: TupleQ[] = [
  // Grade 1 — Iconic Characters & Stars
  [1,"Shonen Anime","Heroes","What yellow electric mouse Pokémon is Ash Ketchum’s best friend?","Pikachu","Charizard","Bulbasaur","Squirtle"],
  [1,"Shonen Anime","Heroes","What is the dream of Naruto Uzumaki in \"Naruto\"?","To become Hokage","To become Pirate King","To catch all Pokémon","To defeat Titans"],
  [1,"Shonen Anime","Heroes","Who wears a straw hat and dreams of finding the One Piece treasure?","Monkey D. Luffy","Ichigo Kurosaki","Tanjiro Kamado","Goku"],
  [1,"Shonen Anime","Origins","From which country does anime originate?","Japan","South Korea","China","United States"],
  [1,"Studio Ghibli","Classics","What giant smiling forest spirit stands in the rain beside Satsuki and Mei?","Totoro","Calcifer","Ponyo","Jiji"],
  [1,"Hollywood Celebrities","Pop Stars","Which global pop superstar released \"Shake It Off,\" \"Love Story,\" and \"Anti-Hero\"?","Taylor Swift","Beyoncé","Rihanna","Ariana Grande"],
  [1,"Hollywood Celebrities","Actors","Which actor plays Iron Man in the Marvel Cinematic Universe?","Robert Downey Jr.","Chris Evans","Mark Ruffalo","Tom Holland"],
  [1,"PH Showbiz","Icons","Which world-champion Filipino boxer is also known as \"Pacman\"?","Manny Pacquiao","Efren Reyes","Hidilyn Diaz","Carlos Yulo"],
  [1,"PH Showbiz","Actors & Hosts","Who is the beloved Kapamilya comedian and \"It’s Showtime\" main host known as the \"Unkabogable Star\"?","Vice Ganda","Vic Sotto","Vhong Navarro","Michael V."],
  [1,"Hollywood Celebrities","Pop Stars","Which pop icon wears the title \"Queen Bey\" and starred in \"Renaissance\"?","Beyoncé","Lady Gaga","Katy Perry","Dua Lipa"],

  // Grade 2 — Fan-Favorite Anime & Entertainment Stars
  [2,"Shonen Anime","Signature Moves","What famous blue energy beam attack does Goku launch in \"Dragon Ball\"?","Kamehameha","Rasengan","Bankai","Gum-Gum Pistol"],
  [2,"Shonen Anime","Demons & Slayers","In \"Demon Slayer,\" who is Tanjiro’s younger sister who gets turned into a demon?","Nezuko Kamado","Shinobu Kocho","Mikasa Ackerman","Sakura Haruno"],
  [2,"Shonen Anime","Heroes","What is the name of the school where Deku trains to be a Pro Hero in \"My Hero Academia\"?","U.A. High School","Konoha Academy","True Cross Academy","Yuuei Middle"],
  [2,"Shonen Anime","Pets & Mascots","Who is the cute pink-haired telepath adopted by Loid Forger in \"Spy x Family\"?","Anya Forger","Chika Fujiwara","Kagura","Yor Briar"],
  [2,"Anime Terms","Vocabulary","What is the Japanese comic book format that most anime series are adapted from?","Manga","Webtoon","Storyboard","Novella"],
  [2,"Studio Ghibli","Classics","Which 2001 Studio Ghibli movie follows Chihiro working in a bathhouse for spirits?","Spirited Away","Princess Mononoke","Kiki’s Delivery Service","Howl’s Moving Castle"],
  [2,"Hollywood Celebrities","Actors","Which actor played Spider-Man in \"No Way Home\" alongside Zendaya?","Tom Holland","Andrew Garfield","Tobey Maguire","Timothée Chalamet"],
  [2,"Hollywood Celebrities","Pop Stars","Which Filipino-American singer had smash hits with \"drivers license\" and \"good 4 u\"?","Olivia Rodrigo","Bruno Mars","Saweetie","H.E.R."],
  [2,"PH Showbiz","Icons","Which Filipina beauty queen won Miss Universe 2018 with her iconic \"lava walk\"?","Catriona Gray","Pia Wurtzbach","Gloria Diaz","Margie Moran"],
  [2,"PH Showbiz","Sports Heroes","Who won the Philippines’ first-ever Olympic gold medal in weightlifting at Tokyo 2020?","Hidilyn Diaz","Carlos Yulo","Nesthy Petecio","EJ Obiena"],

  // Grade 3 — Deeper Anime Lore & Celebrity Milestones
  [3,"Shonen Anime","Pirates & Crews","What is the name of Luffy’s ship after the Going Merry in \"One Piece\"?","Thousand Sunny","Red Force","Moby Dick","Oro Jackson"],
  [3,"Shonen Anime","Titans","What are the three massive walls protecting humanity in \"Attack on Titan\"?","Maria, Rose, and Sina","North, South, and East","Alpha, Beta, and Gamma","Stone, Iron, and Gold"],
  [3,"Shonen Anime","Curses","In \"Jujutsu Kaisen,\" who is the blindfolded strongest modern sorcerer and mentor to Yuji?","Satoru Gojo","Megumi Fushiguro","Suguru Geto","Ryomen Sukuna"],
  [3,"Shonen Anime","Death Note","What is the name of the apple-loving Shinigami who drops the Death Note into Light Yagami’s world?","Ryuk","Rem","Sidoh","Gelus"],
  [3,"Studio Ghibli","Directors","Which legendary co-founder of Studio Ghibli directed \"Spirited Away\" and \"Princess Mononoke\"?","Hayao Miyazaki","Makoto Shinkai","Satoshi Kon","Hideaki Anno"],
  [3,"Anime Terms","Vocabulary","What acronym denotes a Japanese animated release made directly for home video rather than TV broadcast?","OVA (Original Video Animation)","OP","ED","OST"],
  [3,"Hollywood Celebrities","Directors","Which director created \"Titanic,\" \"Avatar,\" and \"The Terminator\"?","James Cameron","Steven Spielberg","Christopher Nolan","Quentin Tarantino"],
  [3,"Hollywood Celebrities","Awards","Which Hollywood actor won his first Academy Award for \"The Revenant\" in 2016 after five previous nominations?","Leonardo DiCaprio","Brad Pitt","Matt Damon","Johnny Depp"],
  [3,"PH Showbiz","Icons","Which Filipina actress won Miss Universe 2015 in Las Vegas?","Pia Wurtzbach","Catriona Gray","Megan Young","Rabiya Mateo"],
  [3,"PH Showbiz","Film Icons","Which Filipino actor starred opposite Kathryn Bernardo in the record-breaking romance \"Hello, Love, Goodbye\"?","Alden Richards","Daniel Padilla","Joshua Garcia","Donny Pangilinan"],

  // Grade 4 — Studios, Seinen, Awards & Showbiz History
  [4,"Shonen Anime","Alchemists","In \"Fullmetal Alchemist,\" what is the name of the fundamental rule that to gain something, something of equal value must be lost?","Equivalent Exchange","Law of Karma","Shinobi Code","Bankai Principle"],
  [4,"Anime Terms","Studios","Which anime studio animated \"Demon Slayer: Kimetsu no Yaiba\" and its dazzling water-breathing effects?","ufotable","MAPPA","Kyoto Animation","Toei Animation"],
  [4,"Anime Terms","Studios","Which studio animated \"Jujutsu Kaisen\" Season 1 & 2 and \"Attack on Titan: The Final Season\"?","MAPPA","Bones","Madhouse","A-1 Pictures"],
  [4,"Studio Ghibli","Films","Which Makoto Shinkai animated film became a global box-office sensation about two teenagers mysteriously swapping bodies?","Your Name (Kimi no Na wa)","Weathering With You","A Silent Voice","The Boy and the Heron"],
  [4,"Anime Terms","Genres","Which anime demographic term refers to stories primarily aimed at young adult and adult men, like \"Berserk\" and \"Vinland Saga\"?","Seinen","Shonen","Shojo","Kodomo"],
  [4,"Hollywood Celebrities","Pop History","Which South Korean director won Best Picture at the 2020 Oscars for \"Parasite\"?","Bong Joon-ho","Park Chan-wook","Lee Chang-dong","Kim Jee-woon"],
  [4,"Hollywood Celebrities","Music","Which artist broke the record for the most Grammy Awards won in history in 2023?","Beyoncé","Taylor Swift","Georg Solti","Stevie Wonder"],
  [4,"PH Showbiz","Film Legends","Who directed the acclaimed Filipino classics \"Himala\" (1982) and \"City After Dark\"?","Ishmael Bernal","Lino Brocka","Brillante Mendoza","Mike de Leon"],
  [4,"PH Showbiz","Film Legends","Which iconic Filipina actress delivered the unforgettable line \"Walang himala!\" in the 1982 film \"Himala\"?","Nora Aunor","Vilma Santos","Sharon Cuneta","Maricel Soriano"],
  [4,"PH Showbiz","Icons","Which Filipino gymnast won two Olympic gold medals in floor exercise and vault at Paris 2024?","Carlos Yulo","Hidilyn Diaz","EJ Obiena","Nesthy Petecio"],

  // Grade 5 — Deep Otaku Cuts & Entertainment Trivia
  [5,"Studio Ghibli","Awards","Which Studio Ghibli movie became the first hand-drawn, non-English animated film to win the Academy Award for Best Animated Feature?","Spirited Away (2003)","My Neighbor Totoro","Howl’s Moving Castle","Princess Mononoke"],
  [5,"Shonen Anime","Bleach","What are the soul-cutting swords wielded by Soul Reapers in \"Bleach\" called?","Zanpakuto","Nichirin Blades","Kunai","Cursed Tools"],
  [5,"Shonen Anime","Hunter x Hunter","What is the name of the life-energy power system in \"Hunter x Hunter\" with six categories including Enhancement and Transmutation?","Nen","Chakra","Ki","Haki"],
  [5,"Anime Terms","Studios","Which legendary anime studio produced \"Neon Genesis Evangelion\" and \"Gurren Lagann\"?","Gainax","Sunrise","Trigger","Wit Studio"],
  [5,"Anime Terms","Genres","What is the literal Japanese translation of the popular anime genre \"isekai\"?","Different world (Another world)","Time leap","Hidden school","Spirit gate"],
  [5,"Hollywood Celebrities","EGOT","Which Filipino-American songwriter behind \"Let It Go\" and \"Remember Me\" became the youngest person ever to earn EGOT status?","Robert Lopez","John Legend","Lin-Manuel Miranda","Jennifer Hudson"],
  [5,"Hollywood Celebrities","Music","Which Filipino-American global pop star, born Peter Gene Hernandez, sang \"Uptown Funk\" and \"Just the Way You Are\"?","Bruno Mars","Enrique Iglesias","Ne-Yo","Pitbull"],
  [5,"PH Showbiz","Global Film","Which Filipino actress won Best Actress at the 2016 Cannes Film Festival for \"Ma’ Rosa\"?","Jaclyn Jose","Nora Aunor","Dolly de Leon","Cherie Gil"],
  [5,"PH Showbiz","Global Film","Which Filipino actress earned BAFTA and Golden Globe nominations for her breakout role as Abigail in \"Triangle of Sadness\"?","Dolly de Leon","Lea Salonga","Solenn Heussaff","Jasmine Curtis-Smith"],
  [5,"PH Showbiz","Film Legends","Which pioneering Filipino director won Best Director at the 2009 Cannes Film Festival for \"Kinatay\"?","Brillante Mendoza","Lav Diaz","Erik Matti","Peque Gallaga"],

  // Grade 6 — Expert Anime, Cinema & Celebrity History
  [6,"Anime Terms","History","Which 1963 television series created by Osamu Tezuka is credited with pioneering the modern Japanese anime aesthetic and production model?","Astro Boy (Tetsuwan Atom)","Speed Racer","Lupin III","Mobile Suit Gundam"],
  [6,"Studio Ghibli","Awards","In 2024, which Hayao Miyazaki film earned Studio Ghibli its second Academy Award for Best Animated Feature?","The Boy and the Heron","The Wind Rises","Ponyo","The Tale of the Princess Kaguya"],
  [6,"Shonen Anime","History","Who is the legendary mangaka behind \"Dragon Ball\" and character designer for \"Dragon Quest\" and \"Chrono Trigger\"?","Akira Toriyama","Eiichiro Oda","Masashi Kishimoto","Tite Kubo"],
  [6,"Anime Terms","Classic Sci-Fi","Which 1988 cyberpunk anime film directed by Katsuhiro Otomo revolutionized global animation with its hand-drawn lighting and Neo-Tokyo motorcycle slides?","Akira","Ghost in the Shell","Cowboy Bebop","Paprika"],
  [6,"Anime Terms","Voice Acting","What is the Japanese industry term for a professional anime voice actor?","Seiyuu","Mangaka","Sensei","Genga"],
  [6,"Hollywood Celebrities","Cinema History","Which actor has won the most Academy Awards for Best Actor (three wins: \"My Left Foot,\" \"There Will Be Blood,\" \"Lincoln\")?","Daniel Day-Lewis","Jack Nicholson","Marlon Brando","Tom Hanks"],
  [6,"Hollywood Celebrities","Box Office","Who directed \"Oppenheimer,\" which swept seven Academy Awards including Best Picture at the 96th Oscars?","Christopher Nolan","Denis Villeneuve","Greta Gerwig","Martin Scorsese"],
  [6,"PH Showbiz","National Artists","Which National Artist for Film directed the 1975 Manila neo-noir masterpiece \"Maynila sa mga Kuko ng Liwanag\"?","Lino Brocka","Ishmael Bernal","Eddie Romero","Gerardo de Leon"],
  [6,"PH Showbiz","Global Film","Which Filipino-American actor played Peter Parker’s best friend Ned Leeds in the Marvel \"Spider-Man\" trilogy?","Jacob Batalon","Nico Santos","Manny Jacinto","Darren Criss"],
  [6,"PH Showbiz","Global TV","Which Filipino-American actor starred as Jason Mendoza on \"The Good Place\" and Qimir in \"The Acolyte\"?","Manny Jacinto","Jacob Batalon","Dante Basco","Reggie Lee"],
];

export const SMARTER_ANIME_CELEB_QUESTIONS: Smarter5thQuestion[] = RAW_ANIME_CELEB.map(
  ([grade, subjectGroup, subCategory, question, correctAnswer, d1, d2, d3], idx) => ({
    id: `anpop_g${grade}_${idx + 1}`,
    grade,
    subjectGroup,
    subCategory,
    question,
    options: [correctAnswer, d1, d2, d3],
    correctAnswer,
  })
);
