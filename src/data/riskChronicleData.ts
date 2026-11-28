export type ChapterId =
  | 'home'
  | 'formazione'
  | 'montemiletto'
  | 'ey'
  | 'profilo'
  | 'zenith'
  | 'contatti';

export type StageSide = 'left' | 'right' | 'center';

export interface FloorDefinition {
  id: ChapterId;
  floorNumber: string;
  floorLabel: string;
  navLabel: string;
  title: string;
  subtitle?: string;
  align: 'left' | 'right' | 'center';
  stageSide: StageSide;
  accentDark: string;
  accentLight: string;
  floorIndex: number;
}

export interface AuditedSectorItem {
  code: string;
  title: string;
}

export interface EducationItem {
  id: string;
  date: string;
  degree: string;
  institution: string;
  grade: string;
}

export const CANDIDATE_INFO = {
  name: 'Alessio Serino',
  headline: 'Risk Management · Cartolarizzazioni L. 130/99 · Senior Audit',
  portraitUrl: '/assets/aistudio/alessio-serino-portrait.jpg',
  birthDate: '18/02/1997',
  location: 'Roma',
  phoneDisplay: '+39 345 344 8228',
  phoneHref: 'tel:+393453448228',
  email: 'alessioserino97@outlook.it',
  emailHref: 'mailto:alessioserino97@outlook.it',
  cvPdfPath: '/assets/aistudio/Alessio_Serino_CV_4439cf26.pdf',
  cvPdfFilename: 'Alessio_Serino_CV.pdf',
  executiveThesis:
    'Dall’ingresso in strada fino alla direzione rischi di Zenith Global: un percorso costruito su rigore analitico, presidio dei controlli interni e governance regolamentare in contesti finanziari complessi.',
  keyFacts: [
    { label: 'Incarico Attuale', value: 'Risk Management · Zenith Global S.p.A.' },
    { label: 'Esperienza Audit', value: 'Senior Auditor · EY S.P.A.' },
    { label: 'Formazione', value: '110 e Lode × 2 · Univ. Salerno' },
  ],
  profileParagraphs: [
    'Esperienza consolidata in audit e risk management, con background nella revisione contabile e nella gestione dei rischi presso aziende operanti in diversi settori.',
    'Attualmente opero nel settore della cartolarizzazione, adottando un approccio strutturato e risk-based per la gestione dei processi e dei controlli.',
    'Le esperienze maturate riflettono una forte capacità analitica, attitudine al miglioramento continuo e competenze nella comunicazione verso organi di governance e supervisione, supportando la crescita e la solidità aziendale in contesti complessi e regolamentati.',
  ],
  gdprNotice:
    'Autorizzo il trattamento dei dati personali contenuti nel mio CV ex art. 13 del decreto legislativo 196/2003 e art. 13 del regolamento UE 2016/679 sulla protezione dei singoli cittadini in merito al trattamento dei dati personali.',
};

export const FLOORS: FloorDefinition[] = [
  {
    id: 'home',
    floorNumber: 'PT',
    floorLabel: 'Piano Terra · Hall Direzionale',
    navLabel: 'Ingresso',
    title: 'Alessio Serino',
    align: 'left',
    stageSide: 'right',
    accentDark: '#f2ba5c',
    accentLight: '#b3620f',
    floorIndex: 0,
  },
  {
    id: 'formazione',
    floorNumber: 'P1',
    floorLabel: 'Piano 01 · Fondamenta Accademiche',
    navLabel: 'Formazione',
    title: 'Istruzione e Competenze',
    subtitle: 'Doppia laurea con 110 e Lode presso l’Università degli Studi di Salerno, strumenti quantitativi e lingue.',
    align: 'right',
    stageSide: 'left',
    accentDark: '#47cbbd',
    accentLight: '#0d5e57',
    floorIndex: 1,
  },
  {
    id: 'montemiletto',
    floorNumber: 'P2',
    floorLabel: 'Piano 02 · 2019',
    navLabel: 'Montemiletto',
    title: 'Comune di Montemiletto',
    subtitle: '04/2019 – 05/2019 · Tirocinante – Area Amministrativa e Contabile | Avellino',
    align: 'left',
    stageSide: 'right',
    accentDark: '#eb8859',
    accentLight: '#a6441e',
    floorIndex: 2,
  },
  {
    id: 'ey',
    floorNumber: 'P3',
    floorLabel: 'Piano 03 · 2021–2024',
    navLabel: 'EY S.p.A.',
    title: 'EY S.P.A. — Senior Auditor',
    subtitle: '11/2021 – 01/2024 · Roma · Revisione contabile, Financial Covenants e sei comparti finanziari vigilati.',
    align: 'right',
    stageSide: 'left',
    accentDark: '#4fd1c5',
    accentLight: '#0c5961',
    floorIndex: 3,
  },
  {
    id: 'profilo',
    floorNumber: 'P4',
    floorLabel: 'Piano 04 · Governance & Metodo',
    navLabel: 'Metodo Risk',
    title: 'Governo dei Rischi e Controlli',
    subtitle: 'Approccio strutturato e risk-based a supporto di processi, vigilanza e solidità aziendale.',
    align: 'left',
    stageSide: 'right',
    accentDark: '#f5c264',
    accentLight: '#bd6d12',
    floorIndex: 4,
  },
  {
    id: 'zenith',
    floorNumber: 'P5',
    floorLabel: 'Piano 05 · Attico Direzionale (Oggi)',
    navLabel: 'Zenith Global',
    title: 'Zenith Global S.p.A.',
    subtitle: '01/2024 – ad oggi · Risk Management | Roma · Presidio L. 130/99, ICAAP, KRI e reportistica CdA.',
    align: 'right',
    stageSide: 'left',
    accentDark: '#47cbbd',
    accentLight: '#0d5e57',
    floorIndex: 5,
  },
  {
    id: 'contatti',
    floorNumber: 'TR',
    floorLabel: 'Terrazza Executive · Contatti',
    navLabel: 'Contatti',
    title: 'Contatti Diretti & Curriculum PDF',
    subtitle: 'Recapiti riservati per selezioni e colloqui, con download immediato del CV integrale.',
    align: 'center',
    stageSide: 'center',
    accentDark: '#eb8859',
    accentLight: '#a6441e',
    floorIndex: 6,
  },
];

export const EDUCATION_ITEMS: EducationItem[] = [
  {
    id: 'magistrale',
    date: '09/2021',
    degree: 'Laurea Magistrale: Economia e Finanza',
    institution: 'Università degli studi di Salerno | Salerno',
    grade: '110 Lode',
  },
  {
    id: 'triennale',
    date: '09/2019',
    degree: 'Laurea di primo livello: Economia Aziendale',
    institution: 'Università degli studi di Salerno | Salerno',
    grade: '110 Lode',
  },
];

export const DIGITAL_SKILLS = [
  'Ottima padronanza suite Microsoft Office (Excel, Word, PowerPoint)',
  'Discreta conoscenza di SAP GUI (Graphical User Interface)',
  'Discreta conoscenza del linguaggio di programmazione R',
];

export const SOFT_SKILLS = [
  'Buona leadership',
  'Ottimo orientamento al lavoro di squadra',
  'Ottima gestione dello stress',
  'Ottime capacità comunicative, approccio positivo, collaborativo e dinamico',
  'Spiccata attitudine al problem solving',
];

export const LANGUAGES = [
  { name: 'Italiano', level: 'Madrelingua' },
  { name: 'Inglese', level: 'B2 · Intermedio avanzato' },
];

export const MONTEMILETTO_DUTIES = [
  'Rendicontazione spese comunali e supporto alla predisposizione dei documenti contabili.',
  'Verifica documentale e controllo di congruità delle spese.',
];

export const EY_SECTORS: AuditedSectorItem[] = [
  { code: '106 TUB', title: 'Intermediari finanziari iscritti all’albo ex art. 106 TUB' },
  { code: 'BANCHE', title: 'Banche e gruppi bancari' },
  { code: 'SGR', title: 'Società di gestione del risparmio (Sgr) e Fondi di investimento' },
  { code: 'IMEL', title: 'Istituti di moneta elettronica (IMEL)' },
  { code: 'PEGNO', title: 'Società autorizzate all’emissione di credito su pegno' },
  { code: 'START-UP', title: 'Start-Up' },
];

export const EY_DUTIES = [
  'Rilevazione processi e individuazione rischi significativi',
  'Revisione dichiarazioni fiscali Ires e Irap e Modelli 770',
  'Revisione contabile Bilancio d’esercizio annuale e infrannuali',
  'Verifica della regolare tenuta della contabilità sociale',
  'Analytical Review e Pool Audit',
  'Attestazione di Conformità dei Vincoli Finanziari (Financial Covenants)',
];

export const ZENITH_DUTIES = [
  'Individuazione e assessment rischi',
  'Control testing e gestione incident',
  'Definizione, monitoraggio e reporting azioni preventive e correttive',
  'Definizione e monitoraggio Key Risk Indicators (KRI)',
  'Analisi e valutazione fornitori e Special Servicer',
  'Analisi operazioni di cartolarizzazione ex L. 130/99',
  'Supporto al processo ICAAP (Internal Capital Adequacy Assessment Process)',
  'Implementazione controlli di congruità tra le segnalazioni di vigilanza',
  'Organizzazione e tenuta Risk Committee',
  'Predisposizione reportistica per il Consiglio di Amministrazione',
];
