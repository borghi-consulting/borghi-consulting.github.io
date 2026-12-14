// The Quick Check questions, copied word for word from the live Google Form
// "Make Crypto Make Sense™ - Quick Check" (read on 11 Dec 2026, re-aligned on 14 Dec 2026 with Hive Manager build 2026-12-14.113). The Hive Manager reads the
// form answers by these exact titles and choices: change the Google Form and this file together.
// tools/check_form_sync.mjs compares the two every day (.github/workflows/check-quiz.yml).
export const ACTION = 'https://docs.google.com/forms/d/e/1FAIpQLSdZbGtKaCRo9e4DeTP9RFwWi275KVkKmuPB46LtM-2vavsxSw/formResponse';
export const FORM_VIEW = 'https://forms.gle/SapWaQJCXMnXCYEQA';

const INCOME = ['It covers the essentials, with little left over', 'Comfortably, with some left over', 'Very well, I put money aside regularly', 'Money is rarely a limit'];
const LEVEL = ['Just getting started', 'A comfortable buffer', 'Real savings or investments working for me', 'Substantial wealth built over the years', 'Prefer not to say'];
const HAVE = ['Own home, no mortgage', 'Home with a mortgage', 'Investments or shares', 'Super / pension fund', 'Savings set aside', 'A business with revenue', 'Crypto', 'None of these'];
const NOSAY = 'A rough feel is enough.';
const ONE_TO_FIVE = ['1', '2', '3', '4', '5'];

const q = (type, entry, title, options, extra) => Object.assign({ type, entry, title, options, required: true }, extra || {});

export const Q = {
  profile: q('choice', 2109293163, 'Which describes you best?', ['I own or run a business', 'I work for an employer', 'I am retired', 'I advise clients professionally: accountant, lawyer, financial adviser, broker or business coach', 'None of the above describes me right now'], { section: 'About you', help: 'Your answer decides which questions come next, so you only see what is relevant to you.' }),
  home: q('choice', 889955068, 'Who shares your home with you?', ['Just me', 'Me and my partner', 'My family, with children'], { section: 'About you' }),

  bIncome: q('choice', 476531179, 'How well does your business pay you today?', INCOME, { section: 'Your business', help: NOSAY }),
  bAssets: q('multi', 2133879968, 'Outside the business, what do you already have? (tick all that apply)', ['Own home, no mortgage', 'Home with a mortgage', 'Investments or shares', 'Super / pension fund', 'Savings set aside', 'The business is most of what I have', 'Crypto', 'None of these'], { section: 'Your business' }),
  bLevel: q('choice', 575558250, 'Outside the business, where are you with savings and investments today?', LEVEL, { section: 'Your business', help: NOSAY }),

  eIncome: q('choice', 1995675915, 'How well does your household income serve you today? All earners together.', INCOME, { section: 'Your situation', help: NOSAY }),
  eAssets: q('multi', 1966919236, 'Which of these do you already have? (tick all that apply)', HAVE, { section: 'Your situation' }),
  eLevel: q('choice', 2078308992, 'Beyond your home and day-to-day needs, where are you with savings and investments today?', LEVEL, { section: 'Your situation', help: NOSAY }),

  rIncome: q('choice', 397526078, 'How well does your income serve you today? Pensions, super and other sources together.', INCOME, { section: 'Your retirement', help: NOSAY }),
  rAssets: q('multi', 1847881898, 'What have you built up over the years? (tick all that apply)', HAVE, { section: 'Your retirement' }),
  rLevel: q('choice', 1418045922, 'Beyond your home and day-to-day needs, how would you describe your savings and investments today?', LEVEL, { section: 'Your retirement', help: NOSAY }),

  s1: q('scale', 1508395182, 'I want part of my wealth to not depend only on banks, property and shares.', ONE_TO_FIVE, { section: 'How you think', help: 'How much do you agree? 1 = not at all, 5 = completely.', ends: ['Not at all', 'Completely'] }),
  s2: q('scale', 1107680805, "I'm interested in assets beyond the traditional ones.", ONE_TO_FIVE, { section: 'How you think', help: 'How much do you agree? 1 = not at all, 5 = completely.', ends: ['Not at all', 'Completely'] }),
  s3: q('scale', 978226855, "I would rather understand things properly before I make a decision.", ONE_TO_FIVE, { section: 'How you think', help: 'How much do you agree? 1 = not at all, 5 = completely.', ends: ['Not at all', 'Completely'] }),
  s4: q('scale', 1343755462, 'I prefer to be guided by an expert rather than do it all alone.', ONE_TO_FIVE, { section: 'How you think', help: 'How much do you agree? 1 = not at all, 5 = completely.', ends: ['Not at all', 'Completely'] }),
  why: q('multi', 44873890, 'What brings you here now?', ['Inflation eating into my savings', 'The cost of living', 'Planning for retirement', 'My super or pension fund', 'An inheritance', 'A windfall or lump sum of money', 'Growing my business', 'Selling my business', "Protecting my family's future", 'I already hold crypto and want to put it in order', 'I hold crypto and I am stuck or unsure about something', 'Just curious'], { section: 'How you think', help: 'Choose all that apply.' }),

  pProf: q('choice', 820706320, 'What is your profession?', ['Accountant or tax adviser', 'Lawyer', 'Financial adviser or planner', 'Mortgage or finance broker', 'Business coach', 'Network leader', 'Insurance or wealth adviser'], { section: 'Your practice' }),
  pRole: q('choice', 71096963, 'What is your role in the practice?', ['I own the practice', 'I am a partner in the practice', 'I hold a senior role with decision-making', 'I work in the practice as an employee or contractor'], { section: 'Your practice' }),
  pClients: q('choice', 1258977206, 'Who are most of your clients?', ['Mostly business owners and families with real savings or investments', 'A mix of everyday earners and wealthier clients', 'Mostly everyday earners with smaller budgets'], { section: 'Your practice' }),
  pOpen: q('scale', 601088428, 'How open are you to bringing crypto education into the conversations you have with your clients? (1 = not open, 5 = very open)', ONE_TO_FIVE, { section: 'Your practice', ends: ['Not open', 'Very open'] }),
  pReferral: q('choice', 1425762965, 'Would you be open to a formal referral arrangement?', ['Yes', 'Maybe, tell me more', 'No'], { section: 'Your practice' }),
  pLicence: q('choice', 671343917, 'Does your licence or regulator allow you to refer clients to an educator like us?', ['Yes', 'I would need to check', 'No'], { section: 'Your practice' }),
  pPersonal: q('choice', 1225389983, 'Separately from your practice: would you like to talk about crypto for yourself or your family?', ['Yes, I would like to talk it through', 'Not at the moment'], { section: 'Your practice', required: false, help: 'Optional. It does not change your answers above, and there is no obligation.' }),

  country: q('select', 1538411969, 'Which country are you based in?', ['Australia', 'New Zealand', 'Italy', 'Austria', 'Belgium', 'Brazil', 'Canada', 'Denmark', 'Finland', 'France', 'Germany', 'Greece', 'India', 'Indonesia', 'Ireland', 'Japan', 'Malaysia', 'Malta', 'Mexico', 'Netherlands', 'Norway', 'Philippines', 'Portugal', 'Singapore', 'South Africa', 'Spain', 'Sweden', 'Switzerland', 'Thailand', 'United Arab Emirates', 'United Kingdom', 'United States of America', 'Other country'], { section: 'Where to reach you' }),
  found: q('choice', 1935925658, 'How did you find us?', ['Instagram', 'LinkedIn', 'Facebook', 'TikTok', 'Telegram', 'WhatsApp', 'X (Twitter)', 'YouTube', 'Google', 'Podcast', 'Newsletter', 'Referred by someone', 'In person', 'At an event', 'Other'], { section: 'Where to reach you', compact: true }),
  name: q('text', 1118474019, 'Full name', null, { section: 'Where to reach you', auto: 'name' }),
  email: q('email', 308285191, 'Email', null, { section: 'Where to reach you', auto: 'email' }),
  mobile: q('tel', 1982079255, 'Mobile', null, { section: 'Where to reach you', auto: 'tel', required: false }),
  social: q('text', 1367736106, 'Social media or website link', null, { section: 'Where to reach you', auto: 'url', required: false, help: 'Instagram, LinkedIn, Facebook, YouTube, or any page about you or your business.' }),

  consent: q('check', 1847938580, 'Data Usage Consent', ['I consent to Borghi Consulting using my personal data to provide the requested services, in accordance with applicable privacy laws and regulations.'], { section: 'Privacy and consent' }),
  disclaimer: q('check', 561224268, 'Disclaimer', ['I have read and accept the disclaimer.'], { section: 'Privacy and consent', help: 'The information shared through this form and during any consultation is for educational and strategic purposes only. It does not constitute financial advice, investment recommendations, or legal guidance. Borghi Consulting is not a licensed financial advisor or brokerage entity. All actions involving crypto assets are undertaken at your own risk.' })
};

const END = ['country', 'found', 'name', 'email', 'mobile', 'social', 'consent', 'disclaimer'];
const THINK = ['s1', 's2', 's3', 's4', 'why'];

// pages = the Google Form page numbers a respondent walks through (needed when submitting)
export function path(profile) {
  const P = Q.profile.options;
  if (profile === P[0]) return { keys: ['profile', 'home', 'bIncome', 'bAssets', 'bLevel', ...THINK, ...END], pages: '0,1,4,6' };
  if (profile === P[2]) return { keys: ['profile', 'home', 'rIncome', 'rAssets', 'rLevel', ...THINK, ...END], pages: '0,3,4,6' };
  if (profile === P[3]) return { keys: ['profile', 'home', 'pProf', 'pRole', 'pClients', 'pOpen', 'pReferral', 'pLicence', 'pPersonal', ...END], pages: '0,5,6' };
  return { keys: ['profile', 'home', 'eIncome', 'eAssets', 'eLevel', ...THINK, ...END], pages: '0,2,4,6' };
}

export function validValue(key, v) {
  const d = Q[key];
  const empty = v === undefined || v === null || v === '' || (Array.isArray(v) && !v.length);
  if (empty) return !d.required;
  if (d.type === 'multi' || d.type === 'check') return Array.isArray(v) && new Set(v).size === v.length && v.every(x => d.options.includes(x));
  if (typeof v !== 'string' || v.length > 300) return false;
  if (d.options) return d.options.includes(v);
  if (d.type === 'email') return /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v);
  return v.trim().length > 0;
}
