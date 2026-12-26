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

const RAW_TRAVEL: TupleQ[] = [
  // Grade 1 — Famous Places & Travel Basics
  [1,"Famous Landmarks","Europe","In which European city would you visit the Eiffel Tower?","Paris","Rome","Madrid","Berlin"],
  [1,"Famous Landmarks","Asia","Which massive ancient stone wall stretches across northern China?","Great Wall of China","Hadrian’s Wall","Berlin Wall","Western Wall"],
  [1,"World Capitals","Asia","What is the capital city of Japan?","Tokyo","Seoul","Bangkok","Beijing"],
  [1,"World Capitals","Europe","What is the capital city of the United Kingdom?","London","Dublin","Paris","Lisbon"],
  [1,"PH Travel","Islands & Beaches","Which Philippine island in Aklan is world-famous for its powdery white-sand beach?","Boracay","Siquijor","Catanduanes","Camiguin"],
  [1,"PH Travel","Wonders","Which province is home to the famous rolling Chocolate Hills?","Bohol","Palawan","Ilocos Norte","Laguna"],
  [1,"Travel Basics","Documents","What small booklet do travelers need to stamp when flying to another country?","Passport","Library Card","Report Card","Boarding Bus Pass"],
  [1,"World Cuisines","Food","From which country did pizza and pasta originate?","Italy","France","Spain","Greece"],
  [1,"World Currencies","Money","What is the official currency of Japan?","Yen","Won","Peso","Euro"],
  [1,"World Capitals","Americas","What is the capital city of the United States?","Washington, D.C.","New York City","Los Angeles","Chicago"],

  // Grade 2 — Capitals, Landmarks & Philippine Destinations
  [2,"World Capitals","Asia","What is the capital city of South Korea?","Seoul","Busan","Tokyo","Hanoi"],
  [2,"World Capitals","Asia","What is the capital city of Thailand?","Bangkok","Phuket","Jakarta","Manila"],
  [2,"Famous Landmarks","Americas","Which iconic green statue welcomes visitors to New York Harbor?","Statue of Liberty","Christ the Redeemer","Lincoln Memorial","Cloud Gate"],
  [2,"Famous Landmarks","Middle East","Which ancient triangular tombs stand on the Giza plateau near Cairo?","Great Pyramids of Giza","Hanging Gardens","Petra","Colosseum"],
  [2,"PH Travel","Islands & Beaches","Which Philippine island province is often voted one of the best islands in the world for El Nido and Coron?","Palawan","Mindoro","Masbate","Tarlac"],
  [2,"PH Travel","Surfing","Which island in Surigao del Norte is nicknamed the \"Surfing Capital of the Philippines\"?","Siargao","Cebu","Samar","Leyte"],
  [2,"World Currencies","Money","What shared currency is used by most European Union countries like France, Germany, and Spain?","Euro","Pound","Franc","Krona"],
  [2,"World Cuisines","Food","Which Southeast Asian country is famous for Pad Thai and Tom Yum soup?","Thailand","Vietnam","Malaysia","Cambodia"],
  [2,"Famous Landmarks","Oceania","Which sail-shaped performing arts center sits on the harbor of Sydney, Australia?","Sydney Opera House","Sky Tower","Burj Khalifa","Marina Bay Sands"],
  [2,"World Capitals","Europe","What is the capital city of Italy?","Rome","Milan","Venice","Florence"],

  // Grade 3 — Geography, Airports & Cultural Spots
  [3,"Famous Landmarks","Asia","Which gleaming white marble mausoleum in Agra, India was built by Emperor Shah Jahan?","Taj Mahal","Angkor Wat","Borobudur","Himeji Castle"],
  [3,"Famous Landmarks","Americas","Which colossal statue of Jesus overlooks Rio de Janeiro from Corcovado Mountain?","Christ the Redeemer","Angel of Independence","Moai","El Ángel"],
  [3,"World Capitals","Oceania","What is the capital city of Australia?","Canberra","Sydney","Melbourne","Brisbane"],
  [3,"World Capitals","Americas","What is the capital city of Canada?","Ottawa","Toronto","Vancouver","Montreal"],
  [3,"PH Travel","Heritage","Which preserved Spanish-colonial cobblestone street in Vigan, Ilocos Sur is a UNESCO World Heritage Site?","Calle Crisologo","Session Road","Colon Street","Escolta"],
  [3,"PH Travel","Mountains","Which Benguet mountain is famous for hiking above a breathtaking \"sea of clouds\" at sunrise?","Mount Pulag","Mount Mayon","Mount Taal","Mount Samat"],
  [3,"Airports & Geography","IATA Codes","Which major Philippine international gateway uses the 3-letter airport code MNL?","Ninoy Aquino International Airport","Mactan-Cebu Airport","Clark International Airport","Davao International Airport"],
  [3,"World Cuisines","Food","Which noodle soup made with fragrant broth, rice noodles, and herbs is a signature dish of Vietnam?","Pho","Ramen","Laksa","Bibimbap"],
  [3,"World Currencies","Money","What is the official currency of South Korea?","South Korean Won","Yen","Baht","Ringgit"],
  [3,"Famous Landmarks","Asia","Which Singapore resort hotel features three towers topped by a giant ship-shaped sky park?","Marina Bay Sands","Petronas Towers","Taipei 101","Merlion Park"],

  // Grade 4 — UNESCO Sites, Time Zones & Travel Smarts
  [4,"Famous Landmarks","Americas","Which ancient Inca citadel perches high in the Andes Mountains of Peru?","Machu Picchu","Chichen Itza","Tikal","Nazca Lines"],
  [4,"Famous Landmarks","Middle East","Which rose-red ancient city in Jordan is carved directly into sandstone cliffs?","Petra","Palmyra","Luxor","Jerash"],
  [4,"Famous Landmarks","Asia","Which massive Hindu-Buddhist temple complex in Cambodia is the largest religious monument on Earth?","Angkor Wat","Borobudur","Bagan","Prambanan"],
  [4,"World Capitals","Europe","What is the capital city of Switzerland?","Bern","Zurich","Geneva","Basel"],
  [4,"World Capitals","Americas","What is the capital city of Brazil?","Brasília","Rio de Janeiro","São Paulo","Salvador"],
  [4,"PH Travel","Wonders","Which dramatic subterranean river national park in Palawan is one of the New7Wonders of Nature?","Puerto Princesa Subterranean River","Hinagdanan Cave","Sumaguing Cave","Callao Cave"],
  [4,"PH Travel","Heritage","Which iconic 2,000-year-old agricultural landmark carved into Ifugao mountains is called the \"Eighth Wonder of the World\"?","Banaue Rice Terraces","Chocolate Hills","Pagsanjan Falls","Hundred Islands"],
  [4,"Airports & Geography","IATA Codes","Which major Tokyo international airport uses the code HND, closer to central Tokyo than Narita?","Haneda Airport","Kansai Airport","Chubu Centrair","Fukuoka Airport"],
  [4,"Airports & Geography","Time Zones","What is the standard UTC time offset of the Philippines?","UTC+8","UTC+7","UTC+9","UTC+5"],
  [4,"World Currencies","Money","What is the official currency of Thailand?","Thai Baht","Indonesian Rupiah","Malaysian Ringgit","Singapore Dollar"],

  // Grade 5 — Deeper Geography, Visas & Iconic Routes
  [5,"World Capitals","Europe","Which European capital city straddles the Danube River, formed by uniting Buda and Pest in 1873?","Budapest","Prague","Vienna","Belgrade"],
  [5,"World Capitals","Africa","What is the capital city of Kenya, famous as the \"Safari Capital of the World\"?","Nairobi","Lagos","Cape Town","Addis Ababa"],
  [5,"Famous Landmarks","Europe","Which breathtaking basilica in Barcelona designed by Antoni Gaudí has been under construction since 1882?","Sagrada Família","Notre-Dame","St. Peter’s Basilica","Duomo di Milano"],
  [5,"Airports & Geography","Borderless Europe","What common European travel zone allows passport-free crossing across 29 countries like France, Italy, and Switzerland?","Schengen Area","Mercosur","ASEAN","Commonwealth"],
  [5,"Airports & Geography","IATA Codes","Which 3-letter code identifies Singapore Changi Airport?","SIN","SGP","CHN","SGA"],
  [5,"Airports & Geography","IATA Codes","Which 3-letter code belongs to Incheon International Airport serving Seoul, South Korea?","ICN","SEL","KOR","PUS"],
  [5,"PH Travel","Islands & Beaches","Which secluded northern island group in the Philippines is famous for rolling green hills, stone Ivatan houses, and Honesty Coffee Shop?","Batanes","Camiguin","Tawi-Tawi","Romblon"],
  [5,"PH Travel","Wonders","Which remote Sulu Sea marine park is a UNESCO World Heritage Site renowned for pristine coral walls and sharks?","Tubbataha Reefs Natural Park","Apo Reef","Olango Island","Tañon Strait"],
  [5,"World Cuisines","Food","Which Spanish saffron rice dish cooked in a wide shallow pan originated in Valencia?","Paella","Tapas","Risotto","Ceviche"],
  [5,"World Currencies","Money","Which currency is used in Switzerland?","Swiss Franc (CHF)","Euro (EUR)","Swiss Mark","Swiss Crown"],

  // Grade 6 — Expert Geography, Aviation & Global Heritage
  [6,"Airports & Geography","Geography","What is the name of the imaginary 0° longitude line passing through the Royal Observatory in London?","Prime Meridian","Equator","Tropic of Cancer","International Date Line"],
  [6,"World Capitals","Asia","What is the capital city of Kazakhstan, renamed back to its earlier name in 2022?","Astana","Almaty","Tashkent","Bishkek"],
  [6,"World Capitals","Oceania","Which capital city is the southernmost national capital on Earth?","Wellington, New Zealand","Canberra, Australia","Suva, Fiji","Port Moresby, PNG"],
  [6,"Airports & Geography","Aviation","Which international airport code is famously \"DXB\" and ranks among the world’s busiest for international passenger traffic?","Dubai International Airport","Doha Hamad Airport","Abu Dhabi Airport","Delhi Airport"],
  [6,"Airports & Geography","Aviation","What is the 3-letter IATA code for London Heathrow Airport?","LHR","LDN","LGW","LCY"],
  [6,"Famous Landmarks","Wonders","Which breathtaking carved rock monastery city in northern Ethiopia features 11 medieval monolithic churches cut downward from solid rock?","Lalibela","Aksum","Gondar","Timbuktu"],
  [6,"World Geography","Natural Extremes","What is the deepest known oceanic trench on Earth, located in the western Pacific Ocean east of the Philippines?","Mariana Trench","Philippine Trench","Tonga Trench","Java Trench"],
  [6,"PH Travel","Geography","Which tiny island in the Philippines is known as the \"Island Born of Fire\" because it hosts more volcanoes per square kilometer than any other island on Earth?","Camiguin","Biliran","Marinduque","Guimaras"],
  [6,"World Currencies","Money","What is the official currency of Vietnam?","Vietnamese Dong (VND)","Vietnamese Kip","Vietnamese Riel","Vietnamese Baht"],
  [6,"World Capitals","Americas","Which South American city serves as the administrative capital of Bolivia, located over 3,600 meters above sea level?","La Paz","Sucre","Quito","Bogotá"],
];

export const SMARTER_TRAVEL_QUESTIONS: Smarter5thQuestion[] = RAW_TRAVEL.map(
  ([grade, subjectGroup, subCategory, question, correctAnswer, d1, d2, d3], idx) => ({
    id: `trv_g${grade}_${idx + 1}`,
    grade,
    subjectGroup,
    subCategory,
    question,
    options: [correctAnswer, d1, d2, d3],
    correctAnswer,
  })
);
