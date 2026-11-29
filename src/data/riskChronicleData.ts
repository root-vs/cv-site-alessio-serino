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
  buttonCode: string;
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

const BASE = import.meta.env.BASE_URL;

export const CANDIDATE_INFO = {
  name: 'Alessio Serino',
  headline: 'Risk Management · Securitization (Law 130/99) · Senior Audit',
  portraitUrl: `${BASE}assets/aistudio/alessio-serino-portrait.jpg`,
  birthDate: '18/02/1997',
  location: 'Rome, Italy',
  phoneDisplay: '+39 345 344 8228',
  phoneHref: 'tel:+393453448228',
  email: 'alessioserino97@outlook.it',
  emailHref: 'mailto:alessioserino97@outlook.it',
  cvPdfPath: `${BASE}assets/aistudio/Alessio_Serino_CV_4439cf26.pdf`,
  cvPdfFilename: 'Alessio_Serino_CV.pdf',
  executiveThesis:
    'A career shaped by analytical rigor, continuous learning, and a deep passion for financial governance—strengthening internal controls and strategic resilience across complex regulated institutions.',
  keyFacts: [
    { label: 'Current Role', value: 'Risk Management · Zenith Global S.p.A.' },
    { label: 'Audit Background', value: 'Senior Auditor · EY S.P.A.' },
    { label: 'Education', value: '110/110 Cum Laude × 2 · Univ. of Salerno' },
  ],
  profileParagraphs: [
    'Consolidated experience in audit and risk management, grounded in statutory financial auditing and enterprise risk oversight across diverse industries.',
    'Currently operating within the securitization sector, applying a structured, risk-based approach to governance, process design, and internal control frameworks.',
    'Driven by continuous study and analytical precision, paired with effective communication toward governance and supervisory boards to support sound decision-making and institutional resilience.',
  ],
  gdprNotice:
    'I hereby authorize the processing of personal data contained in my curriculum vitae pursuant to Italian Legislative Decree 196/2003 (Art. 13) and EU Regulation 2016/679 (GDPR, Art. 13).',
};

export const FLOORS: FloorDefinition[] = [
  {
    id: 'home',
    floorNumber: 'PT',
    buttonCode: '00',
    floorLabel: 'Ground Floor · Executive Lobby',
    navLabel: 'Overview',
    title: 'Alessio Serino',
    align: 'left',
    stageSide: 'right',
    accentDark: '#f5c451',
    accentLight: '#b45309',
    floorIndex: 0,
  },
  {
    id: 'formazione',
    floorNumber: 'P1',
    buttonCode: '01',
    floorLabel: 'Floor 01 · Academic Foundation',
    navLabel: 'Education',
    title: 'Education & Core Skills',
    subtitle: 'Double Summa Cum Laude (110/110 with honors) at the University of Salerno, quantitative tools, and languages.',
    align: 'right',
    stageSide: 'left',
    accentDark: '#38bdf8',
    accentLight: '#0369a1',
    floorIndex: 1,
  },
  {
    id: 'montemiletto',
    floorNumber: 'P2',
    buttonCode: '02',
    floorLabel: 'Floor 02 · 2019',
    navLabel: 'Internship',
    title: 'Internship — Accounting & Administration',
    subtitle: '04/2019 – 05/2019 · Local Public Authority | Avellino, Italy',
    align: 'left',
    stageSide: 'right',
    accentDark: '#fb923c',
    accentLight: '#c2410c',
    floorIndex: 2,
  },
  {
    id: 'ey',
    floorNumber: 'P3',
    buttonCode: '03',
    floorLabel: 'Floor 03 · 2021–2024',
    navLabel: 'EY S.p.A.',
    title: 'EY S.P.A. — Senior Auditor',
    subtitle: '11/2021 – 01/2024 · Rome · Statutory audit, Financial Covenants, and six supervised financial sectors.',
    align: 'right',
    stageSide: 'left',
    accentDark: '#38bdf8',
    accentLight: '#0284c7',
    floorIndex: 3,
  },
  {
    id: 'profilo',
    floorNumber: 'P4',
    buttonCode: '04',
    floorLabel: 'Floor 04 · Governance & Method',
    navLabel: 'Risk Method',
    title: 'Risk Governance & Controls',
    subtitle: 'A structured, risk-based methodology supporting processes, regulatory oversight, and institutional resilience.',
    align: 'left',
    stageSide: 'right',
    accentDark: '#f5c451',
    accentLight: '#b45309',
    floorIndex: 4,
  },
  {
    id: 'zenith',
    floorNumber: 'P5',
    buttonCode: '05',
    floorLabel: 'Floor 05 · Executive Penthouse (Present)',
    navLabel: 'Zenith Global',
    title: 'Zenith Global S.p.A.',
    subtitle: '01/2024 – Present · Risk Management | Rome · Law 130/99 securitizations, ICAAP, KRI monitoring, and Board reporting.',
    align: 'right',
    stageSide: 'left',
    accentDark: '#34d399',
    accentLight: '#047857',
    floorIndex: 5,
  },
  {
    id: 'contatti',
    floorNumber: 'TR',
    buttonCode: '06',
    floorLabel: 'Rooftop Terrace · Contact',
    navLabel: 'Contact',
    title: 'Direct Contact & Resume PDF',
    subtitle: 'Direct channels for executive inquiries and interviews, with instant download of the full curriculum vitae.',
    align: 'center',
    stageSide: 'center',
    accentDark: '#f5c451',
    accentLight: '#0369a1',
    floorIndex: 6,
  },
];

export const EDUCATION_ITEMS: EducationItem[] = [
  {
    id: 'magistrale',
    date: '09/2021',
    degree: 'Master’s Degree: Economics & Finance',
    institution: 'University of Salerno | Salerno, Italy',
    grade: '110/110 Cum Laude',
  },
  {
    id: 'triennale',
    date: '09/2019',
    degree: 'Bachelor’s Degree: Business Administration',
    institution: 'University of Salerno | Salerno, Italy',
    grade: '110/110 Cum Laude',
  },
];

export const DIGITAL_SKILLS = [
  'Advanced proficiency in Microsoft Office Suite (Excel, Word, PowerPoint)',
  'Working knowledge of SAP GUI (Graphical User Interface)',
  'Working knowledge of the R programming language',
];

export const SOFT_SKILLS = [
  'Strong leadership',
  'Teamwork orientation',
  'Stress resilience',
  'Clear executive communication, positive and dynamic approach',
  'Analytical problem solving',
];

export const LANGUAGES = [
  { name: 'Italian', level: 'Native' },
  { name: 'English', level: 'B2 · Upper-Intermediate' },
];

export const MONTEMILETTO_DUTIES = [
  'Municipal expenditure reporting and support in preparing statutory accounting records.',
  'Document verification and expenditure compliance checks.',
];

export const EY_SECTORS: AuditedSectorItem[] = [
  { code: '106 TUB', title: 'Financial intermediaries registered under Art. 106 TUB' },
  { code: 'BANKS', title: 'Banks and banking groups' },
  { code: 'AMC / FUNDS', title: 'Asset Management Companies (SGR) and Investment Funds' },
  { code: 'EMI', title: 'Electronic Money Institutions (EMI)' },
  { code: 'PAWN CREDIT', title: 'Authorized pledge-lending finance companies' },
  { code: 'START-UP', title: 'High-growth Start-Ups' },
];

export const EY_DUTIES = [
  'Process mapping and identification of significant risks',
  'Tax audit of IRES, IRAP, and Form 770 corporate filings',
  'Statutory audit of annual and interim financial statements',
  'Verification of proper corporate bookkeeping compliance',
  'Analytical Review and Pool Audit procedures',
  'Financial Covenants compliance certification',
];

export const ZENITH_DUTIES = [
  'Enterprise risk identification and assessment',
  'Control testing and incident management',
  'Definition, monitoring, and reporting of preventive & corrective actions',
  'Definition and monitoring of Key Risk Indicators (KRIs)',
  'Due diligence and evaluation of vendors and Special Servicers',
  'Analysis of securitization transactions under Italian Law 130/99',
  'Support to the ICAAP (Internal Capital Adequacy Assessment Process)',
  'Implementation of cross-consistency checks across supervisory reports',
  'Organization and coordination of the Risk Committee',
  'Preparation of executive reporting for the Board of Directors',
];
