// Who sees the booking pop-up at the end of the Quick Check: a "Customer Profile" or "Partner Profile"
// result. This is the verdict part of the Hive Manager rules (leadFit_compute_ in 30_Lead_Qualification.gs),
// run here because the Hive Manager scores the form only after the visitor has left. The two must agree:
// tests/site_qualify_parity.test.cjs in the Hive Manager repository compares them. Change both together.
// Runs only in the Worker (the worker folder is not published as a page).
import { Q } from '../check-form.js';

const at = (key, v) => Q[key].options.indexOf(v);
const scale = n => { n = Number(n); return n >= 1 ? (Math.min(n, 5) - 1) / 4 : 0; };
const tier = (frac, hi, lo) => frac >= hi ? 2 : (frac > lo ? 1 : 0);
const FIT = [[1, 1, 2], [2, 3, 4], [3, 4, 5]];                 // [means tier][mindset tier]
const INCOME_PTS = [0, 0.7, 1, 1];                            // the four phrases, then "Prefer not to say"
const LEVEL_PTS = [0, 0.3, 0.7, 1];
const WEALTH = ['Own home, no mortgage', 'Investments or shares', 'Super / pension fund', 'Savings set aside'];
const OUTSIDE = ['Investments or shares', 'Super / pension fund', 'Savings set aside'];

export function qualifies(a) {
  const profile = at('profile', a.profile);
  if (profile === 3) {                                        // partner
    const relevant = at('pProf', a.pProf) > -1 && a.pProf !== 'Other' ? 1 : 0;
    const clients = [1, 0.5, 0][at('pClients', a.pClients)] || 0;
    const role = [1, 1, 1, 0.4][at('pRole', a.pRole)] || 0;
    const open = [1, 0.5, 0][at('pReferral', a.pReferral)] || 0;
    const interest = 0.35 * scale(a.pOpen) + 0.65 * open;
    return FIT[tier((relevant + clients + role) / 3, 0.75, 0.25)][tier(interest, 0.7, 0.35)] >= 3 && at('pReferral', a.pReferral) !== 2;
  }
  const retired = profile === 2;
  const k = profile === 0 ? 'b' : retired ? 'r' : 'e';
  const income = at(k + 'Income', a[k + 'Income']), level = at(k + 'Level', a[k + 'Level']);
  // never offered straight away: income or savings not shared, savings just starting, living alone
  if (income < 0 || income > 3 || level < 1 || level > 3 || at('home', a.home) === 0) return false;
  const assets = a[k + 'Assets'] || [];
  const wealth = Math.max(LEVEL_PTS[level], WEALTH.some(x => assets.includes(x)) ? 1 : 0, assets.includes('Home with a mortgage') ? 0.3 : 0);
  let means;
  if (profile === 0) means = (INCOME_PTS[income] + Math.max(LEVEL_PTS[level], OUTSIDE.some(x => assets.includes(x)) ? 1 : 0)) / 2;
  else means = (1 + (retired ? Math.max(INCOME_PTS[income], level === 3 ? 1 : 0) : INCOME_PTS[income]) + wealth) / 3;
  const trigger = (a.why || []).some(x => x !== 'Just curious') ? 1 : 0;
  const mind = (trigger + scale(a.s2) + scale(a.s1) + 1.5 * scale(a.s3) + 1.5 * scale(a.s4)) / 6;
  return FIT[tier(means, 0.75, 0.25)][tier(mind, 0.7, 0.45)] >= 4;
}
