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

const RAW_PH_POLITICS: TupleQ[] = [
  // Grade 1 — Civics Basics & Local Community
  [1,"Government Basics","Executive Branch","What is the official residence and workplace of the President of the Philippines?","Malacañang Palace","Rizal Park","Intramuros","Luneta Grandstand"],
  [1,"Government Basics","Local Government","What is the smallest political unit in the Philippines?","Barangay","Region","Continent","District"],
  [1,"Government Basics","Elections","Who leads a barangay in the Philippines?","Barangay Captain (Punong Barangay)","City Mayor","Provincial Governor","Senator"],
  [1,"Government Basics","Elections","At what minimum age can a Filipino citizen vote in national elections?","18 years old","15 years old","21 years old","25 years old"],
  [1,"Government Basics","Symbols & Civic Duties","Which agency manages and supervises national and local elections in the Philippines?","COMELEC","DepEd","DOH","PAGASA"],
  [1,"Government Basics","Local Government","Who is the chief executive officer of a Philippine city or municipality?","Mayor","Barangay Secretary","Tanod","Senator"],
  [1,"Government Basics","Local Government","Who serves as the head of a Philippine province?","Governor","Speaker","Chief Justice","Ambassador"],
  [1,"Government Basics","Three Branches","How many co-equal branches make up the Philippine national government?","Three","Two","Four","Five"],
  [1,"Government Basics","Symbols & Civic Duties","Which document is the supreme law of the Philippines?","The Constitution","The Barangay Logbook","The Dictionary","The Telephone Book"],
  [1,"Government Basics","Elections","Where do voters go on Election Day to cast their ballots?","Polling Precinct","Shopping Mall Cinema","Post Office","Bus Terminal"],

  // Grade 2 — Branches, Leaders & Youth Governance
  [2,"Three Branches","Executive Branch","Who is the second-highest executive official of the Philippines who succeeds the President if needed?","Vice President","Speaker of the House","Senate President","Chief Justice"],
  [2,"Three Branches","Legislative Branch","What is the lawmaking body of the Philippines called?","Congress","Supreme Court","Cabinet","Civil Service"],
  [2,"Three Branches","Legislative Branch","What are the two chambers of the Philippine Congress?","Senate and House of Representatives","Cabinet and Court","Region and Province","Police and Army"],
  [2,"Three Branches","Judicial Branch","What is the highest court in the Philippines?","Supreme Court","Regional Trial Court","Barangay Hall","Municipal Court"],
  [2,"Local Government","Youth Council","What does SK stand for in Philippine barangay youth governance?","Sangguniang Kabataan","Samahan ng Kalye","Sentro ng Karunungan","Sining at Kultura"],
  [2,"Philippine Presidents","Founding Leaders","Who was the first President of the Philippines?","Emilio Aguinaldo","Manuel L. Quezon","Jose P. Laurel","Sergio Osmeña"],
  [2,"Elections","Voting Rules","How many years is one full term for a Philippine President?","6 years","4 years","3 years","8 years"],
  [2,"Symbols & Civic Duties","Citizenship","What official Philippine citizen anthem begins with \"Bayang magiliw\"?","Lupang Hinirang","Panatang Makabayan","Pilipinas Kong Mahal","Ako ay Pilipino"],
  [2,"Three Branches","Judicial Branch","How many justices sit on the Philippine Supreme Court, including the Chief Justice?","15","9","12","21"],
  [2,"Three Branches","Legislative Branch","How many senators make up the Senate of the Philippines?","24","12","36","50"],

  // Grade 3 — Constitution, Cabinet & Elections
  [3,"Constitution","1987 Charter","In what year was the current Philippine Constitution ratified?","1987","1973","1935","1998"],
  [3,"Three Branches","Legislative Branch","What title is given to the presiding officer of the Philippine Senate?","Senate President","House Speaker","Chief Justice","Executive Secretary"],
  [3,"Three Branches","Legislative Branch","What title is given to the presiding officer of the House of Representatives?","Speaker of the House","Senate President","Ombudsman","Solicitor General"],
  [3,"Philippine Presidents","Commonwealth Era","Which President is remembered as the \"Father of the National Language\"?","Manuel L. Quezon","Elpidio Quirino","Carlos P. Garcia","Diosdado Macapagal"],
  [3,"Philippine Presidents","Historic Milestones","Who became the first female President of the Philippines in 1986?","Corazon Aquino","Gloria Macapagal-Arroyo","Miriam Defensor Santiago","Leni Robredo"],
  [3,"Elections","Term Limits","Can an elected Philippine President run for a second consecutive 6-year term?","No, limited to one term","Yes, up to two terms","Yes, unlimited terms","Yes, after a 1-year break"],
  [3,"Government Agencies","Cabinet Departments","Which department handles public basic education in the Philippines?","DepEd","DOH","DPWH","DILG"],
  [3,"Government Agencies","Cabinet Departments","Which department builds and maintains national roads and bridges?","DPWH","DOT","DENR","DA"],
  [3,"Elections","National Polls","In which month are regular Philippine national and local elections held?","May","November","June","January"],
  [3,"Local Government","Regions","Which special region in Luzon encompasses Metro Manila’s 16 cities and 1 municipality?","National Capital Region (NCR)","CALABARZON","MIMAROPA","CAR"],

  // Grade 4 — Presidents, Laws & Checks and Balances
  [4,"Philippine Presidents","Post-War Leaders","Which President known as the \"Champion of the Masses\" opened Malacañang Palace to ordinary citizens?","Ramon Magsaysay","Ferdinand Marcos Sr.","Elpidio Quirino","Manuel Roxas"],
  [4,"Philippine Presidents","Historic Milestones","Which President changed Philippine Independence Day from July 4 to June 12?","Diosdado Macapagal","Carlos P. Garcia","Fidel V. Ramos","Joseph Estrada"],
  [4,"Philippine Presidents","Policies","Which President championed the \"Filipino First\" economic policy?","Carlos P. Garcia","Benigno Aquino III","Manuel Roxas","Ferdinand Marcos Sr."],
  [4,"Philippine Presidents","Historic Milestones","Who served as the first President of the Third Philippine Republic in 1946?","Manuel Roxas","Sergio Osmeña","Jose P. Laurel","Elpidio Quirino"],
  [4,"Constitution","Bill of Rights","Which article of the 1987 Constitution contains the Philippine Bill of Rights?","Article III","Article I","Article VII","Article XI"],
  [4,"Three Branches","Checks & Balances","What power allows the President to reject a bill passed by Congress?","Veto power","Impeachment","Subpoena","Judicial review"],
  [4,"Local Government","Autonomy Law","Which 1991 law decentralized power and budgets to provinces, cities, municipalities, and barangays?","Local Government Code (RA 7160)","Data Privacy Act (RA 10173)","Sin Tax Law (RA 10351)","Anti-Red Tape Act"],
  [4,"Government Agencies","Watchdogs","Which constitutional body audits all government revenues, expenditures, and use of public funds?","Commission on Audit (COA)","Civil Service Commission (CSC)","Department of Finance","Bangko Sentral ng Pilipinas"],
  [4,"Three Branches","Legislative Branch","What is the term length of a Philippine Senator?","6 years","3 years","4 years","9 years"],
  [4,"Three Branches","Legislative Branch","What is the term length of a member of the House of Representatives?","3 years","6 years","4 years","5 years"],

  // Grade 5 — Constitutional Commissions, Impeachment & History
  [5,"Constitution","Impeachment","Under the 1987 Constitution, which chamber has the exclusive power to initiate all impeachment cases?","House of Representatives","Senate","Supreme Court","Ombudsman"],
  [5,"Constitution","Impeachment","Which chamber acts as the court that tries and decides all impeachment cases?","Senate","House of Representatives","Sandiganbayan","Court of Appeals"],
  [5,"Government Agencies","Accountability","Which independent office investigates and prosecutes public officials accused of graft and corruption?","Office of the Ombudsman","Commission on Human Rights","Department of Justice","National Privacy Commission"],
  [5,"Government Agencies","Special Court","Which special anti-graft court tries criminal and civil cases involving corrupt public officials?","Sandiganbayan","Court of Tax Appeals","Sharia District Court","Regional Trial Court"],
  [5,"Constitution","Historic Charters","Which 1899 constitution established the First Philippine Republic in Bulacan?","Malolos Constitution","Biak-na-Bato Constitution","1935 Constitution","Freedom Constitution"],
  [5,"Elections","Party-List","What percentage of seats in the House of Representatives is reserved for the Party-List system?","20%","10%","25%","50%"],
  [5,"Philippine Presidents","Modern History","Which peaceful 1986 uprising along Epifanio de los Santos Avenue restored democratic rule?","EDSA People Power Revolution","Mendiola March","First Quarter Storm","Bataan Death March"],
  [5,"Government Agencies","Constitutional Commissions","What are the three independent Constitutional Commissions under the 1987 Constitution?","CSC, COMELEC, and COA","DOJ, DILG, and DND","CHR, NEDA, and BSP","DA, DENR, and BFAR"],
  [5,"Three Branches","Executive Branch","What is the constitutional rule requiring the President’s cabinet appointments to be reviewed by a congressional panel?","Commission on Appointments confirmation","Referendum vote","Supreme Court ballot","Barangay assembly"],
  [5,"Local Government","Mindanao Autonomy","Which Bangsamoro region replaced ARMM after the ratification of the Bangsamoro Organic Law?","BARMM","CAR","SOCCSKSARGEN","Caraga"],

  // Grade 6 — Advanced Constitutional Law & Political History
  [6,"Constitution","1987 Charter","Under the 1987 Constitution, how many days can the President initially proclaim Martial Law or suspend habeas corpus without Congressional extension?","60 days","30 days","90 days","120 days"],
  [6,"Constitution","Amendments","Which three modes exist to propose amendments or revisions to the 1987 Philippine Constitution?","Constituent Assembly, Constitutional Convention, People’s Initiative","Executive Order, Senate Resolution, Supreme Court Writ","Plebiscite, Referendum, Recall","Impeachment, Veto, Judicial Review"],
  [6,"Three Branches","Judicial Branch","Which legal writ protects a person’s right to life, liberty, and security when violated or threatened by an unlawful act?","Writ of Amparo","Writ of Kalikasan","Writ of Mandamus","Writ of Quo Warranto"],
  [6,"Three Branches","Judicial Branch","Which legal remedy created by the Philippine Supreme Court specifically protects the constitutional right to a balanced and healthful ecology?","Writ of Kalikasan","Writ of Habeas Data","Writ of Certiorari","Writ of Prohibition"],
  [6,"Constitution","Qualifications","What is the minimum age required by the 1987 Constitution to run for President or Vice President of the Philippines?","40 years old","35 years old","30 years old","45 years old"],
  [6,"Constitution","Qualifications","What is the minimum age required to be elected Senator of the Philippines?","35 years old","30 years old","25 years old","40 years old"],
  [6,"Laws & Governance","Landmark Laws","Which 1995 Republic Act established the Commission on Higher Education (CHED) and TESDA?","RA 7722 (with RA 7796 for TESDA)","RA 9003","RA 8424","RA 9262"],
  [6,"Laws & Governance","Landmark Laws","Which 1991 landmark act governs the collection of internal revenue taxes and was later amended by the TRAIN Law (RA 10963)?","National Internal Revenue Code (RA 8424)","Local Government Code","Omnibus Election Code","Anti-Graft and Corrupt Practices Act"],
  [6,"Three Branches","Legislative Branch","Under the 1987 Constitution, within how many days must the President act on a bill before it lapses into law automatically?","30 days","15 days","45 days","60 days"],
  [6,"Elections","Historical Cases","Which 1968 Republic Act is officially known as the Anti-Graft and Corrupt Practices Act?","RA 3019","RA 6713","RA 9184","RA 7610"],
];

export const SMARTER_PH_POLITICS_QUESTIONS: Smarter5thQuestion[] = RAW_PH_POLITICS.map(
  ([grade, subjectGroup, subCategory, question, correctAnswer, d1, d2, d3], idx) => ({
    id: `phpol_g${grade}_${idx + 1}`,
    grade,
    subjectGroup,
    subCategory,
    question,
    options: [correctAnswer, d1, d2, d3],
    correctAnswer,
  })
);
