/* hero.js 1.1.0 (2026-12-02): the header of forumplaybook.com/facilitate/eudaimonia/.
   Two interactive emblems and three ways to show a photo from Colton's own library:
     emblem "arch"     six stones hold up the keystone, eudaimonia; point at a stone to read it,
                       tap it to pull it out and watch the keystone slip
     emblem "sliders"  drag the six parts to where your life is today; the line under them names
                       what is holding and what is asking for attention
     photo 1  fade              (Hiroshima, Japan, 2019), the plainest pick, chosen for looks
     photo 2  parallax          (Saas-Fee, Switzerland, 2023), the panorama drifts with scroll and pointer
     photo 3  double exposure   (Ireland, 2026, inside the Hiroshima sunset, 2019)
   ?hero=arch|sliders and ?photo=1|2|3 pick one; on the dev lane a small switch under the hero does the same.
   Reduced motion turns every movement off. Nothing is stored or sent. */
(function () {
  'use strict';
  var hero = document.getElementById('hero');
  if (!hero) return;
  var reduce = false;
  try { reduce = matchMedia('(prefers-reduced-motion: reduce)').matches; } catch (e) { /* old browser */ }

  var PARTS = [
    ['Hygieia', 'health, of body and mind', 'mental and physical health'],
    ['Autarkeia', 'enough, and needing little', 'financial and material stability'],
    ['Euthymia', 'a settled, cheerful mind', 'happiness and life satisfaction'],
    ['Eudaimonia', 'a life going well all the way through', ''],
    ['Aretē', 'excellence of character', 'character and virtue'],
    ['Telos', 'the end you aim at', 'meaning and purpose'],
    ['Oikeiōsis', 'the widening circle of care', 'close social relationships']
  ];
  var CAPS = { 1: 'Hiroshima, Japan · 2019', 2: 'Saas-Fee, Switzerland · 2023', 3: 'Hiroshima, Japan · 2019, with Ireland · 2026' };
  var NS = 'http://www.w3.org/2000/svg';
  function el(name, attrs) { var n = document.createElementNS(NS, name); for (var k in attrs) n.setAttribute(k, attrs[k]); return n; }

  /* ---------- the arch ---------- */
  var arch = document.getElementById('arch');
  var cap = document.getElementById('arch-cap');
  var capDefault = cap ? cap.innerHTML : '';
  var stones = [];
  var key = null;
  function pt(r, deg) { var a = deg * Math.PI / 180; return [200 + r * Math.cos(a), 236 - r * Math.sin(a)]; }
  function sector(r1, r2, a1, a2) {
    var p1 = pt(r2, a1), p2 = pt(r2, a2), p3 = pt(r1, a2), p4 = pt(r1, a1);
    return 'M' + p1[0].toFixed(1) + ' ' + p1[1].toFixed(1) + ' A' + r2 + ' ' + r2 + ' 0 0 1 ' + p2[0].toFixed(1) + ' ' + p2[1].toFixed(1) +
      ' L' + p3[0].toFixed(1) + ' ' + p3[1].toFixed(1) + ' A' + r1 + ' ' + r1 + ' 0 0 0 ' + p4[0].toFixed(1) + ' ' + p4[1].toFixed(1) + ' Z';
  }
  function say(i) {
    if (!cap) return;
    var p = PARTS[i];
    cap.innerHTML = '<b>' + p[0] + '</b> · ' + p[1] + (p[2] ? '<span>Research domain: ' + p[2] + '</span>' : '<span>The keystone: what the six parts hold up</span>');
  }
  function settle() {
    var pulled = stones.filter(function (s) { return s.classList.contains('out'); }).length;
    if (key) key.classList.toggle('slip', pulled > 0);
    if (pulled && cap) cap.innerHTML = '<b>Take a part away and the keystone slips.</b><span>Tap the stone again to put it back.</span>';
  }
  if (arch) {
    var gap = 1.6, n = PARTS.length, span = (180 - gap * (n - 1)) / n;
    arch.appendChild(el('path', { d: 'M8 236 H112 M288 236 H392', class: 'eu-arch-base' }));
    PARTS.forEach(function (p, i) {
      var a1 = 180 - i * (span + gap), a2 = a1 - span, mid = (a1 + a2) / 2;
      var isKey = i === 3;
      var g = el('g', { class: 'eu-stone' + (isKey ? ' key' : ''), tabindex: '0', role: 'button', 'aria-pressed': 'false',
        'aria-label': p[0] + ', ' + p[1] + (p[2] ? '. Research domain: ' + p[2] : '') });
      g.style.setProperty('--dx', (Math.cos(mid * Math.PI / 180) * 16).toFixed(1) + 'px');
      g.style.setProperty('--dy', (-Math.sin(mid * Math.PI / 180) * 16).toFixed(1) + 'px');
      g.style.setProperty('--i', i);
      g.appendChild(el('path', { d: sector(isKey ? 96 : 100, isKey ? 204 : 192, a1, a2) }));
      var c = pt(isKey ? 150 : 146, mid);
      var rot = mid > 90 ? 180 - mid : -mid;
      if (isKey) rot = -90;
      var t = el('text', { x: c[0].toFixed(1), y: c[1].toFixed(1), transform: 'rotate(' + rot.toFixed(1) + ' ' + c[0].toFixed(1) + ' ' + c[1].toFixed(1) + ')',
        'text-anchor': 'middle', 'dominant-baseline': 'central' });
      t.textContent = p[0];
      g.appendChild(t);
      g.addEventListener('mouseenter', function () { if (!g.classList.contains('out')) say(i); });
      g.addEventListener('focus', function () { say(i); });
      g.addEventListener('mouseleave', function () { if (cap && !hero.querySelector('.eu-stone.out')) cap.innerHTML = capDefault; });
      var toggle = function () {
        if (isKey) { say(i); return; }
        var out = !g.classList.contains('out');
        g.classList.toggle('out', out);
        g.setAttribute('aria-pressed', out ? 'true' : 'false');
        if (out) settle(); else { settle(); say(i); }
      };
      g.addEventListener('click', toggle);
      g.addEventListener('keydown', function (e) { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); toggle(); } });
      arch.appendChild(g);
      if (isKey) key = g; else stones.push(g);
    });
    if (!reduce) { arch.classList.add('build'); arch.getBoundingClientRect(); setTimeout(function () { arch.classList.remove('build'); }, 60); }
  }

  /* ---------- the sliders ---------- */
  var box = document.getElementById('sliders');
  var read = document.getElementById('sl-read');
  var SIX = [['Euthymia', 7], ['Hygieia', 6], ['Telos', 8], ['Aretē', 7], ['Oikeiōsis', 5], ['Autarkeia', 6]];
  var vals = SIX.map(function (s) { return s[1]; });
  function paint(input, v) { input.style.setProperty('--fill', (v * 10) + '%'); }
  function readout() {
    if (!read) return;
    var hi = 0, lo = 0;
    vals.forEach(function (v, i) { if (v > vals[hi]) hi = i; if (v < vals[lo]) lo = i; });
    if (vals[hi] === vals[lo]) { read.innerHTML = 'Even all the way around. <a href="#reading">Take the full reading</a>'; return; }
    read.innerHTML = 'Holding: <b>' + SIX[hi][0] + '</b> · Asking for attention: <b>' + SIX[lo][0] + '</b> · <a href="#reading">Take the full reading</a>';
  }
  if (box) {
    SIX.forEach(function (s, i) {
      var row = document.createElement('label');
      row.className = 'eu-sl';
      var name = document.createElement('span'); name.className = 'n'; name.textContent = s[0];
      var input = document.createElement('input');
      input.type = 'range'; input.min = 0; input.max = 10; input.step = 1; input.value = s[1];
      input.setAttribute('aria-label', s[0] + ', 0 to 10');
      var num = document.createElement('span'); num.className = 'v'; num.textContent = s[1];
      paint(input, s[1]);
      input.addEventListener('input', function () { vals[i] = Number(input.value); num.textContent = input.value; paint(input, vals[i]); readout(); });
      row.appendChild(name); row.appendChild(input); row.appendChild(num);
      box.appendChild(row);
    });
    readout();
  }

  /* ---------- the photos ---------- */
  var phCap = document.getElementById('ph-cap');
  function load(n) {
    hero.querySelectorAll('.eu-ph-' + n + ' img[data-src]').forEach(function (img) {
      if (img.dataset.srcset) img.srcset = img.dataset.srcset;
      img.src = img.dataset.src;
      img.removeAttribute('data-src');
    });
  }
  function setPhoto(n) {
    n = String(n);
    if (!CAPS[n]) n = '1';
    load(n);
    hero.dataset.photo = n;
    if (phCap) phCap.textContent = CAPS[n];
    mark();
  }
  function setEmblem(e) {
    if (e !== 'sliders') e = 'arch';
    hero.dataset.emblem = e;
    mark();
  }
  var opts = document.getElementById('opts');
  function mark() {
    if (!opts) return;
    opts.querySelectorAll('button').forEach(function (b) {
      var on = (b.dataset.photo && b.dataset.photo === hero.dataset.photo) || (b.dataset.emblem && b.dataset.emblem === hero.dataset.emblem);
      b.setAttribute('aria-pressed', on ? 'true' : 'false');
    });
  }
  function remember() {
    try {
      var u = new URL(location.href);
      u.searchParams.set('hero', hero.dataset.emblem);
      u.searchParams.set('photo', hero.dataset.photo);
      history.replaceState(null, '', u.pathname + '?' + u.searchParams.toString() + location.hash);
    } catch (e) { /* old browser */ }
  }

  var q = {};
  try { new URL(location.href).searchParams.forEach(function (v, k) { q[k] = v; }); } catch (e) { /* old browser */ }
  setEmblem(q.hero || 'arch');
  setPhoto(q.photo || '1');

  var devLane = /^(dev\.|localhost$|127\.0\.0\.1$)/.test(location.hostname) || location.protocol === 'file:' || 'options' in q;
  if (opts && devLane) {
    opts.hidden = false;
    opts.addEventListener('click', function (e) {
      var b = e.target.closest('button');
      if (!b) return;
      if (b.dataset.photo) setPhoto(b.dataset.photo);
      if (b.dataset.emblem) setEmblem(b.dataset.emblem);
      remember();
    });
  }

  if (!reduce) {
    hero.getBoundingClientRect(); setTimeout(function () { hero.classList.add('lit'); }, 40);
    /* parallax (photo 2) and the slow drift of the second exposure (photo 3), from scroll and pointer */
    var px = 0, py = 0, ticking = false;
    var pano = hero.querySelector('.eu-ph-2 img');
    var x2 = hero.querySelector('.eu-ph-3 .x2');
    function frame() {
      ticking = false;
      var r = hero.getBoundingClientRect();
      if (r.bottom < 0) return;
      var s = Math.min(Math.max(-r.top / r.height, 0), 1);
      if (hero.dataset.photo === '2' && pano) pano.style.transform = 'translate3d(' + (-8 - px * 6).toFixed(2) + '%,' + (s * 18 + py * 2).toFixed(2) + '%,0)';
      if (hero.dataset.photo === '3' && x2) x2.style.transform = 'translate3d(' + (px * 3).toFixed(2) + '%,' + (s * -10 + py * 2).toFixed(2) + '%,0) scale(1.12)';
    }
    function ask() { if (!ticking) { ticking = true; requestAnimationFrame(frame); } }
    window.addEventListener('scroll', ask, { passive: true });
    hero.addEventListener('pointermove', function (e) {
      if (e.pointerType !== 'mouse') return;
      var r = hero.getBoundingClientRect();
      px = (e.clientX - r.left) / r.width - 0.5;
      py = (e.clientY - r.top) / r.height - 0.5;
      ask();
    });
    frame();
  }
})();
