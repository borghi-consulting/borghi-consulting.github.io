// Navigation test: menu closes on pageshow, page-index links do not add history entries.
// Needs jsdom (not a site dependency): JSDOM=path/to/jsdom/lib/api.js node tools/test_nav.mjs .
const { JSDOM } = await import(process.env.JSDOM || '/tmp/dom/node_modules/jsdom/lib/api.js');
import fs from 'fs';
const root = process.argv[2];
let fail = 0; const ok = (c, m) => { console.log((c ? 'PASS ' : 'FAIL ') + m); if (!c) fail = 1; };
async function load(page) {
  const html = fs.readFileSync(`${root}/${page}`, 'utf8').replace(/<script[^>]*src=[^>]*><\/script>/g, '');
  const dom = new JSDOM(html, { url: `https://borghiconsulting.com/${page.replace('.html','')}`, runScripts: 'outside-only', pretendToBeVisual: true });
  const w = dom.window;
  w.matchMedia = w.matchMedia || (q => ({ matches: false, addEventListener() {}, removeEventListener() {} }));
  w.IntersectionObserver = class { observe() {} unobserve() {} disconnect() {} };
  w.Element.prototype.scrollIntoView = function () { w.__scrolled = this.id || this.tagName; };
  w.scrollTo = () => {};
  w.eval(fs.readFileSync(`${root}/site-nav.js`, 'utf8'));
  return w;
}
for (const page of ['services.html', 'faq.html', 'index.html']) {
  const w = await load(page); const d = w.document;
  const mm = d.getElementById('mm'), burger = d.querySelector('.mx-burger');
  if (mm) {
    // open the menu like a visitor, then simulate the browser restoring the page
    const b = d.querySelector('.mx-tab-open') || burger; b && b.click();
    const wasOpen = mm.hidden === false;
    mm.querySelector('a[href]') && 0;
    w.dispatchEvent(new w.Event('pageshow'));
    ok(wasOpen && mm.hidden === true && !d.body.classList.contains('mm-lock') && !mm.classList.contains('on'), `${page}: menu open -> pageshow closes it (wasOpen=${wasOpen})`);
  } else ok(false, `${page}: no #mm`);
  const a = d.querySelector('.pnav a[href^="#"]');
  if (a) {
    const before = w.history.length; w.__scrolled = null;
    const ev = new w.MouseEvent('click', { bubbles: true, cancelable: true });
    a.dispatchEvent(ev);
    ok(ev.defaultPrevented && w.history.length === before && w.location.hash === a.getAttribute('href') && w.__scrolled, `${page}: page-index click scrolls, hash=${w.location.hash}, history ${before}->${w.history.length}`);
    const ev2 = new w.MouseEvent('click', { bubbles: true, cancelable: true, ctrlKey: true });
    a.dispatchEvent(ev2); ok(!ev2.defaultPrevented, `${page}: ctrl-click left to the browser`);
  } else console.log(`INFO ${page}: no page index`);
  const top = d.querySelector('.to-top[href^="#"]');
  if (top) { const ev = new w.MouseEvent('click', { bubbles: true, cancelable: true }); top.dispatchEvent(ev); ok(ev.defaultPrevented, `${page}: Top link handled`); }
  // a normal hash link outside the index keeps working (not captured)
  const skip = d.querySelector('a.skip-link'); if (skip) { const ev = new w.MouseEvent('click', { bubbles: true, cancelable: true }); skip.dispatchEvent(ev); ok(!ev.defaultPrevented, `${page}: skip link untouched`); }
  w.close();
}
process.exit(fail);
