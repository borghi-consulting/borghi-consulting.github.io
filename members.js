/* Members area: sign in with the registration email, list the workshops, open a guide. The session is a signed cookie set by the Worker. */
(function () {
  'use strict';
  var $ = function (id) { return document.getElementById(id); };
  var t0 = Date.now(), state = { guides: {} };

  function api(path, body) {
    var opt = body === undefined ? { credentials: 'same-origin' } : { method: 'POST', credentials: 'same-origin', headers: { 'content-type': 'application/json' }, body: JSON.stringify(body) };
    return fetch(path, opt).then(function (r) { return r.json().catch(function () { return { ok: false }; }); }).catch(function () { return { ok: false, error: 'network' }; });
  }
  function show(which) {
    ['gate', 'dash', 'guide'].forEach(function (id) { $(id).hidden = id !== which; });
    $('leave').hidden = which === 'gate';
    var g = which === 'guide'; $('bar').hidden = !g; $('saved').hidden = !g;
    window.scrollTo(0, 0);
  }
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }

  function dashboard(me) {
    state.me = me;
    $('hello').innerHTML = '<h1>' + (me.name ? 'Welcome, ' + esc(me.name) : 'Your workshops') + '</h1>';
    var box = $('cards'); box.innerHTML = '';
    if (!me.workshops.length) box.innerHTML = '<p>No workshop is linked to this email yet. If you joined one, write to us from the <a href="/contact">contact page</a>.</p>';
    me.workshops.forEach(function (w) {
      var c = document.createElement('div'); c.className = 'card';
      c.innerHTML = '<p class="sec">Workshop · ' + esc(w.date) + '</p><h2>' + esc(w.title) + '</h2><p class="small">Interactive guide: fill it in, tick the boxes and build your own copy.</p><button class="btn" type="button">Open the guide</button>';
      c.querySelector('button').addEventListener('click', function () { openGuide(w.slug); });
      box.appendChild(c);
    });
    show('dash');
  }

  function openGuide(slug) {
    api('/api/members/guide/' + slug).then(function (r) {
      if (!r.ok) { if (r.error === 'session') return show('gate'); return alert('This guide is not available right now. Please try again.'); }
      state.slug = slug; state.unlocked = !!r.unlocked;
      $('out').hidden = true; $('wiz').hidden = false;
      show('guide');
      window.BCGuide.start(r.guide, {
        name: r.name, answers: r.answers,
        unlocked: function () { return state.unlocked; },
        code: function () { return api('/api/members/code/' + slug, {}).then(function (c) { if (!c.ok) throw new Error('code'); return c.code; }); },
        refresh: function () { return api('/api/members/me').then(function (m) { var w = (m.workshops || []).filter(function (x) { return x.slug === slug; })[0]; state.unlocked = !!(w && w.unlocked); return state.unlocked; }); },
        save: function (answers) { return api('/api/members/save/' + slug, { consent: true, answers: answers }).then(function (x) { if (!x.ok) throw new Error('save'); }); },
        event: function (type) { var k = 'bc-ev-' + slug + type; try { if (sessionStorage.getItem(k)) return; sessionStorage.setItem(k, '1'); } catch (e) {} api('/api/members/event/' + slug, { type: type }); }
      });
    });
  }

  $('back').addEventListener('click', function () { api('/api/members/me').then(function (m) { if (m.ok) dashboard(m); else show('gate'); }); });
  $('leave').addEventListener('click', function () { api('/api/members/leave', {}).then(function () { show('gate'); }); });
  $('gateform').addEventListener('submit', function (e) {
    e.preventDefault();
    var err = $('gateerr'); err.textContent = '';
    if (!$('accept').checked) { err.textContent = 'Please accept the Terms and the Privacy Policy to continue.'; return; }
    var email = $('email').value.trim();
    if (!email) { err.textContent = 'Please enter your email address.'; return; }
    var b = $('gatego'); b.disabled = true;
    api('/api/members/enter', { email: email, accept: true, hp: $('hp').value, ms: Date.now() - t0 }).then(function (r) {
      b.disabled = false;
      if (r.ok) { dashboard(r); return; }
      err.textContent = r.error === 'unknown' ? 'We could not find that email among our workshop registrations. Check the address you used to register, or write to us from the contact page.'
        : r.error === 'slow' ? 'Too many attempts. Please wait a little and try again.'
        : r.error === 'email' ? 'That does not look like an email address.'
        : r.error === 'setup' ? 'The members area is not open yet. Please try again later.'
        : 'Something went wrong. Please try again.';
    });
  });

  api('/api/members/me').then(function (m) { if (m.ok) dashboard(m); else show('gate'); });
})();
