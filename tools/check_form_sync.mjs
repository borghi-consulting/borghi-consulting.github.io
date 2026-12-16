// Fails when the live Google Form and check-form.js (the on-site Quick Check) no longer match.
// The Hive Manager reads answers by exact title and choice, so any difference loses data.
//   node tools/check_form_sync.mjs              reads the live forms (Quick Check and contact message)
//   node tools/check_form_sync.mjs saved.html   reads a saved copy of the form page
import { readFileSync } from 'node:fs';
import { Q, ACTION } from '../check-form.js';
import * as contact from '../contact-form.js';

const html = process.argv[2] ? readFileSync(process.argv[2], 'utf8')
  : await (await fetch(ACTION.replace('formResponse', 'viewform'))).text();
const m = html.match(/var FB_PUBLIC_LOAD_DATA_ = (.*?);\s*<\/script>/s);
if (!m) { console.error('Could not read the form definition from the page.'); process.exit(1); }

const live = new Map(); // entry id -> { title, options, required }
for (const item of JSON.parse(m[1])[1][1]) {
  for (const e of item[4] || []) {
    const grid = item[3] === 7;
    live.set(e[0], { title: grid ? e[3][0] : item[1], options: (e[1] || []).map(o => o[0]), required: !!e[2] });
  }
}
const problems = [];
const norm = s => String(s).replace(/\s*\(optional\)\s*$/i, '').trim();
for (const [key, d] of Object.entries(Q)) {
  const l = live.get(d.entry);
  if (!l) { problems.push(`${key}: "${d.title}" is no longer in the form`); continue; }
  if (norm(l.title) !== d.title) problems.push(`${key}: title is now "${l.title}"`);
  const options = d.options || [];
  if (JSON.stringify(l.options) !== JSON.stringify(options)) problems.push(`${key}: choices are now ${JSON.stringify(l.options)}`);
  if (l.required !== d.required) problems.push(`${key}: required is now ${l.required}`);
}
for (const [id, l] of live) if (!Object.values(Q).some(d => d.entry === id)) problems.push(`new question in the form: "${l.title}"`);

if (problems.length) { console.error('Quick Check is out of step with the Google Form:\n- ' + problems.join('\n- ')); process.exit(1); }
console.log(`Quick Check matches the Google Form (${live.size} questions).`);

if (!process.argv[2]) {
  const page = await (await fetch(contact.ACTION.replace('formResponse', 'viewform'))).text();
  const def = page.match(/var FB_PUBLIC_LOAD_DATA_ = (.*?);\s*<\/script>/s);
  if (!def) { console.error('Could not read the contact form definition.'); process.exit(1); }
  const items = new Map();
  for (const item of JSON.parse(def[1])[1][1]) for (const e of item[4] || []) items.set(e[0], { title: item[1], options: (e[1] || []).map(o => o[0]), required: !!e[2] });
  const bad = [];
  for (const [key, d] of Object.entries(contact.FIELDS)) {
    const l = items.get(d.entry);
    // country is a text question in the Google Form (the site holds the list); consent may carry the old wording as a
    // second choice (kept so a cached page is not refused): the site's wording must be among the form's choices.
    // required: the site may be stricter than the form (country is required on the site only).
    const optsOk = d.sentAsText ? l && l.options.length === 0
      : key === 'consent' ? l && (d.options || []).every(o => l.options.includes(o))
      : l && JSON.stringify(l.options) === JSON.stringify(d.options || []);
    const reqOk = l && (l.required === d.required || (d.sentAsText && d.required && !l.required));
    if (!l || l.title !== d.title || !reqOk || !optsOk) bad.push(`${key}: ${JSON.stringify(l)}`);
  }
  if (items.size !== Object.keys(contact.FIELDS).length) bad.push('the number of questions changed');
  if (bad.length) { console.error('Contact page is out of step with the Google Form:\n- ' + bad.join('\n- ')); process.exit(1); }
  console.log('Contact page matches the Google Form.');
}
