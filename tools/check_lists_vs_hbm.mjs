// MANDATORY test, runs before every commit (tools/hooks/pre-commit). Fails when any option list, grid row or
// question title in check-form.js (the on-site Quick Check) differs, character for character, from what the
// Hive Manager reads (QC and QC_CHOICES in hive-beehive-manager-gas/30_Lead_Qualification.gs).
// The website is a mirror: it posts the exact labels to the Google Form, the Hive Manager reads them by text.
// The lists are NEVER retyped here: they are read from the Hive Manager source (or from a JSON export of it).
//
//   node tools/check_lists_vs_hbm.mjs                 looks for the HBM repo next to this one, or in $HBM_DIR
//   node tools/check_lists_vs_hbm.mjs /path/to/hbm    HBM repo folder, or a .json with { QC, QC_CHOICES, QC_LEGACY }
//
// Labels that the Hive Manager still ACCEPTS (QC_LEGACY, old wording of earlier form versions) must never be sent by the site.
import { readFileSync, existsSync } from 'node:fs';
import { createContext, runInContext } from 'node:vm';
import { join, resolve, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { Q } from '../check-form.js';

const here = dirname(fileURLToPath(import.meta.url));
const candidates = [process.argv[2], process.env.HBM_DIR, resolve(here, '..', '..', 'hive-beehive-manager-gas'), resolve(here, '..', '..', '..', 'hive-beehive-manager-gas'), '/home/claude/hive-beehive-manager-gas'].filter(Boolean);
const source = candidates.find(c => existsSync(c) && (c.endsWith('.json') || existsSync(join(c, '30_Lead_Qualification.gs'))));
if (!source) { console.error('FAIL: Hive Manager source not found. Pass its folder (or a JSON export) as the first argument or set HBM_DIR.\nLooked in: ' + candidates.join(', ')); process.exit(1); }

let QC, CH, LEG;
if (source.endsWith('.json')) {
  ({ QC, QC_CHOICES: CH, QC_LEGACY: LEG } = JSON.parse(readFileSync(source, 'utf8')));
} else {
  const ctx = { console, Utilities: {}, SpreadsheetApp: {}, FormApp: {}, ScriptApp: {}, PropertiesService: {}, ErrorHandler: { logError() {} }, CONFIG: {} };
  createContext(ctx);
  runInContext(readFileSync(join(source, '30_Lead_Qualification.gs'), 'utf8'), ctx);
  QC = runInContext('QC', ctx); CH = runInContext('QC_CHOICES', ctx); LEG = runInContext('QC_LEGACY', ctx);
}
const labels = list => list.map(x => Array.isArray(x) ? x[0] : x);

// website question key -> [QC title key, QC_CHOICES list, QC_LEGACY list]
const MAP = {
  found: ['channel', 'channel'], profile: ['profile', 'profile', 'profile'], home: ['household', 'household'],
  bIncome: ['incomeOwner', 'income', 'income'], eIncome: ['incomeHome', 'income', 'income'], rIncome: ['incomeRet', 'income', 'income'],
  bAssets: ['assetsOwner', 'assetsOwner'], eAssets: ['assetsHome', 'assets'], rAssets: ['assetsRet', 'assets'],
  bLevel: ['setOwner', 'capacity'], eLevel: ['setHome', 'capacity'], rLevel: ['setRet', 'capacity'],
  why: ['trigger', 'trigger', 'trigger'],
  pProf: ['pprof', 'pprof', 'pprof'], pRole: ['prole', 'prole', 'prole'], pClients: ['pclients', 'pclients'],
  pOpen: ['pcrypto', null], pReferral: ['popen', 'popen'], pLicence: ['plicence', 'plicence'], pPersonal: ['ppersonal', 'ppersonal'],
  country: ['country', 'country']
};
const GRID = { s1: 0, s2: 1, s3: 2, s4: 3 };            // grid rows are read by position (QC_CHOICES.mindRows)

const problems = [];
const show = s => JSON.stringify(s) + ' [' + [...String(s)].map(c => c.codePointAt(0) > 126 ? 'U+' + c.codePointAt(0).toString(16) : c).join('') + ']';
let lists = 0;

for (const [key, [titleKey, choiceKey, legacyKey]] of Object.entries(MAP)) {
  const d = Q[key];
  if (!d) { problems.push(`${key}: not in check-form.js`); continue; }
  if (d.title !== QC[titleKey]) problems.push(`${key}: title differs\n    site: ${show(d.title)}\n    HBM : ${show(QC[titleKey])}`);
  if (!choiceKey) { if (JSON.stringify(d.options) !== JSON.stringify(['1', '2', '3', '4', '5'])) problems.push(`${key}: scale must be 1 to 5`); continue; }
  const want = labels(CH[choiceKey]), have = d.options || [];
  lists++;
  if (JSON.stringify(have) !== JSON.stringify(want)) {
    const out = [`${key}: options differ from QC_CHOICES.${choiceKey} (site ${have.length}, HBM ${want.length})`];
    for (let i = 0; i < Math.max(have.length, want.length); i++) if (have[i] !== want[i]) out.push(`    #${i + 1} site: ${have[i] === undefined ? '(missing)' : show(have[i])}\n       HBM : ${want[i] === undefined ? '(missing)' : show(want[i])}`);
    problems.push(out.join('\n'));
  }
  if (legacyKey && LEG[legacyKey]) {                       // old wording that HBM still accepts must never be sent
    const current = new Set(want), old = labels(LEG[legacyKey]).filter(x => !current.has(x));
    for (const o of have) if (old.includes(o)) problems.push(`${key}: sends the old label ${show(o)} (QC_LEGACY.${legacyKey})`);
  }
}
labels(CH.mindRows).forEach((t, i) => {
  const key = Object.keys(GRID).find(k => GRID[k] === i);
  lists++;
  if (!Q[key] || Q[key].title !== t) problems.push(`grid row ${i + 1} (${key}): differs from QC_CHOICES.mindRows\n    site: ${show(Q[key] && Q[key].title)}\n    HBM : ${show(t)}`);
  if (LEG.mindRows && labels(LEG.mindRows).includes(Q[key] && Q[key].title) && !labels(CH.mindRows).includes(Q[key].title)) problems.push(`grid row ${i + 1}: sends an old label`);
});
// a site question that the table above does not know about would escape the comparison: fail on it
const known = new Set([...Object.keys(MAP), ...Object.keys(GRID), 'name', 'email', 'mobile', 'social', 'consent', 'disclaimer']);
for (const k of Object.keys(Q)) if (!known.has(k)) problems.push(`${k}: question in check-form.js is not covered by this test, add it to MAP`);
// the other fixed titles
for (const [k, t] of [['name', 'name'], ['email', 'email'], ['mobile', 'phone'], ['social', 'social'], ['consent', 'consent'], ['disclaimer', 'disclaimer']]) if (Q[k].title !== QC[t]) problems.push(`${k}: title differs\n    site: ${show(Q[k].title)}\n    HBM : ${show(QC[t])}`);

if (problems.length) { console.error(`Quick Check lists differ from the Hive Manager (${source}):\n- ` + problems.join('\n- ')); process.exit(1); }
console.log(`Quick Check lists match the Hive Manager character for character: ${lists} lists and grid rows compared (${source.endsWith('.json') ? source : source + '/30_Lead_Qualification.gs'}).`);
