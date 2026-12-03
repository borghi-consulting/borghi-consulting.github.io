/* Site navigation, shared by every page. No dependencies.
   1. Measures the fixed header and the section bar so sticky elements stack exactly.
   2. Highlights the section you are in.
   3. "Back" returns to the exact point before an in-page jump. */
(function () {
  var d = document, root = d.documentElement.style;
  var gnav = d.querySelector('.gnav'), bar = d.querySelector('.pnav');

  function fit() {
    var gh = gnav ? gnav.offsetHeight : 0;
    var top = gh + (bar ? bar.offsetHeight : 0);
    root.setProperty('--gnav-h', gh + 'px');
    root.setProperty('--sc-top', top + 'px');
    if (bar) bar.querySelectorAll('a[href^="#"]').forEach(function (a) {
      var t = d.getElementById(a.getAttribute('href').slice(1));
      if (t) t.style.scrollMarginTop = (top + 14) + 'px';
    });
  }
  fit();
  window.addEventListener('resize', fit);
  window.addEventListener('load', fit);

  var back = d.createElement('button');
  back.type = 'button'; back.className = 'sc-back'; back.hidden = true;
  back.innerHTML = '&larr; Back'; back.setAttribute('aria-label', 'Back to where you were');
  d.body.appendChild(back);
  var stack = [];
  d.addEventListener('click', function (e) {
    var a = e.target.closest && e.target.closest('a[href^="#"]');
    if (!a || a.getAttribute('href').length < 2) return;
    stack.push(window.scrollY);
    if (stack.length > 20) stack.shift();
    back.hidden = false;
  });
  back.addEventListener('click', function () {
    if (!stack.length) return;
    var y = stack.pop();
    window.scrollTo({ top: y, behavior: 'instant' });
    setTimeout(function () { if (Math.abs(window.scrollY - y) > 2) window.scrollTo({ top: y, behavior: 'instant' }); }, 250);
    if (!stack.length) back.hidden = true;
  });

  if (!bar || !('IntersectionObserver' in window)) return;
  var links = [].slice.call(bar.querySelectorAll('a[href^="#"]:not([data-filter])')), map = {};
  links.forEach(function (a) { map[a.getAttribute('href').slice(1)] = a; });
  var obs = new IntersectionObserver(function (entries) {
    entries.forEach(function (e) {
      if (!e.isIntersecting) return;
      var k = map[e.target.id];
      if (!k) return;
      links.forEach(function (a) { a.removeAttribute('aria-current'); });
      k.setAttribute('aria-current', 'true');
      var ul = k.closest('ul');
      if (ul && ul.scrollWidth > ul.clientWidth) ul.scrollLeft = k.parentNode.offsetLeft - ul.offsetLeft - 24;
    });
  }, { rootMargin: '-140px 0px -60% 0px' });
  Object.keys(map).forEach(function (id) { var el = d.getElementById(id); if (el) obs.observe(el); });
})();
