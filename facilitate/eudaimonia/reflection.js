/* reflection.js 1.0.0 (2026-12-02): the on-screen Eudaimonia Reflection at forumplaybook.com/facilitate/eudaimonia/.
   Sixteen questions, 0 to 10, one at a time; then a short reading: the shape of the six parts, the part that is
   holding, the part asking for attention with a Stoic question, a split inside one part, inner life against
   circumstances, and the practice to try. Everything is worked out here in the browser; nothing is stored or sent.
   The questions are Colton's own wording, not the Global Flourishing Study survey. */
(function () {
  'use strict';

  var PARTS = [
    { key: 'euthymia', name: 'Euthymia', gloss: 'a settled, cheerful mind',
      q: [['Stepping back and looking at your whole life right now, how content are you with it?', 'Not at all', 'Completely'],
          ['In a normal week, how much of the time do you feel good?', 'Almost none', 'Almost all']],
      low: 'Seneca asked a restless friend whether the trouble was in his circumstances or in what he carried from place to place. Name one thing you keep carrying.',
      kin: 'In the research, life satisfaction and happiness carried the largest links to flourishing a year later (0.20).' },
    { key: 'hygieia', name: 'Hygieia', gloss: 'health, of body and mind',
      q: [['How well is your body holding up for the life you are asking it to live?', 'Poorly', 'Very well'],
          ['How steady is your mind right now: your mood, your stress, your ability to think clearly?', 'Not steady', 'Very steady']],
      low: 'The Stoics called health a preferred indifferent: not the good itself, but worth choosing, because it lets you act well. What is one thing within your control this month, for your body or your mind?',
      kin: 'In the research, mental health (0.19) and physical health (0.17) ranked near the top.' },
    { key: 'telos', name: 'Telos', gloss: 'the end you aim at',
      q: [['How much of what fills your week feels worth the time it takes?', 'Very little', 'All of it'],
          ['If someone asked what your life is for, how clear would your answer be?', 'Not clear', 'Very clear']],
      low: 'Telos is the archer\'s target. Without one, every shot feels random. Finish this sentence before the week is out: my life is for ...',
      kin: 'In the research, meaningful activities (0.20) and understanding your purpose (0.18) were among the strongest predictors.' },
    { key: 'arete', name: 'Aretē', gloss: 'excellence of character',
      q: [['When doing the right thing costs you something, how often do you still do it?', 'Rarely', 'Every time'],
          ['How well do you trade what you want now for what matters more later?', 'Poorly', 'Very well']],
      low: 'Of the four virtues (wisdom, courage, justice and self-control), which one would the people closest to you say you are short on right now?',
      kin: 'In the research, an orientation to promote good (0.14) and delayed gratification (0.12) both predicted flourishing a year later.' },
    { key: 'oikeiosis', name: 'Oikeiōsis', gloss: 'the widening circle of care',
      q: [['How full are your closest relationships: partner, family, friends?', 'Empty', 'Full'],
          ['If your life fell apart tomorrow, how sure are you of who would show up?', 'Not sure', 'Completely sure']],
      low: 'Hierocles drew a life as circles: you at the center, then family, friends, community. His practice was to draw the outer circles one step closer. Who is one person to bring one circle in?',
      kin: 'In the research, relationship contentment (0.18) predicted flourishing a year later, and loneliness pulled it down (−0.12).' },
    { key: 'autarkeia', name: 'Autarkeia', gloss: 'enough, and needing little',
      q: [['How free are you from worry about covering what your household needs each month (your household, not the business)?', 'Worried', 'Free of worry'],
          ['How settled do you feel about the basics: a safe home, enough, and the people who depend on you?', 'Unsettled', 'Settled']],
      low: 'Seneca wrote that the poor man is not the one who has too little but the one who craves more. Which of your worries is about having enough, and which is about wanting more?',
      kin: 'In the research, financial security (0.14) predicted flourishing a year later; earning in the top fifth (0.02) barely did.' }
  ];

  var PRACTICES = [
    { key: 'eleutheria', name: 'Eleutheria', gloss: 'freedom',
      q: ['How free are you to spend your days on what matters most to you?', 'Not free', 'Completely free'],
      tip: 'Freedom to pursue what matters was among the strongest predictors in the research (0.16). Epictetus started with one sort: what is up to you, and what is not. List three things weighing on you and sort them.' },
    { key: 'elpis', name: 'Elpis', gloss: 'hope',
      q: ['How hopeful are you about the year ahead?', 'Not hopeful', 'Very hopeful'],
      tip: 'Here the two lenses part ways. The research found hope among the strongest predictors (0.16); Seneca tied hope to fear and warned against leaning on it. Which is missing for you: hope about how things turn out, or confidence in how you will meet them?' },
    { key: 'eucharistia', name: 'Eucharistia', gloss: 'gratitude',
      q: ['How often do you stop and notice what you are grateful for?', 'Rarely', 'Every day'],
      tip: 'Gratitude predicted flourishing a year later (0.14). Marcus Aurelius opened the Meditations with a list of what he owed to each person in his life. Write three lines of your own.' },
    { key: 'koinonia', name: 'Koinōnia', gloss: 'fellowship',
      q: ['How often do you feel truly with people, rather than alone among them?', 'Rarely', 'Most of the time'],
      tip: 'Loneliness pulled flourishing down a year later (−0.12), by more than top-fifth income lifted it (0.02). Who would you call tonight if something went wrong, and when did you last call them for no reason?' }
  ];

  // the sixteen questions in order
  var QS = [];
  PARTS.forEach(function (p, pi) { p.q.forEach(function (q, qi) { QS.push({ part: pi, idx: qi, term: p.name, gloss: p.gloss, text: q[0], lo: q[1], hi: q[2] }); }); });
  PRACTICES.forEach(function (p, pi) { QS.push({ practice: pi, term: p.name, gloss: p.gloss, text: p.q[0], lo: p.q[1], hi: p.q[2] }); });

  var $ = function (id) { return document.getElementById(id); };
  var answers = new Array(QS.length);
  var at = 0;

  function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }

  function show(i) {
    at = i;
    var q = QS[i];
    $('step-label').textContent = 'Question ' + (i + 1) + ' of ' + QS.length;
    $('step-bar').style.width = ((i + 1) / QS.length * 100) + '%';
    $('q-term').textContent = q.term + ' · ' + q.gloss;
    $('q-text').textContent = q.text;
    $('q-lo').textContent = '0 · ' + q.lo;
    $('q-hi').textContent = '10 · ' + q.hi;
    var dots = $('q-dots');
    dots.innerHTML = '';
    for (var n = 0; n <= 10; n++) {
      var id = 'q' + i + '-' + n;
      var input = document.createElement('input');
      input.type = 'radio'; input.name = 'q' + i; input.id = id; input.value = n;
      if (answers[i] === n) input.checked = true;
      var label = document.createElement('label');
      label.htmlFor = id; label.textContent = n;
      label.setAttribute('aria-label', n + ' of 10');
      input.addEventListener('change', onPick);
      dots.appendChild(input); dots.appendChild(label);
    }
    $('back').disabled = i === 0;
  }

  function onPick(e) {
    answers[at] = Number(e.target.value);
    var next = at + 1;
    setTimeout(function () {
      if (next < QS.length) { show(next); focusFirst(); } else { finish(); }
    }, 180);
  }

  function focusFirst() {
    var el = document.querySelector('#q-dots input:checked') || document.querySelector('#q-dots input');
    if (el) el.focus({ preventScroll: true });
  }

  function partScores() {
    var s = PARTS.map(function () { return []; });
    QS.forEach(function (q, i) { if (q.part !== undefined) s[q.part].push(answers[i]); });
    return s;
  }
  function avg(a) { return a.reduce(function (x, y) { return x + y; }, 0) / a.length; }
  function fmt(n) { return (Math.round(n * 10) / 10).toFixed(1).replace(/\.0$/, ''); }

  function reading() {
    var pairs = partScores();
    var scores = pairs.map(avg);
    var order = scores.map(function (v, i) { return i; });
    var hi = order.slice().sort(function (a, b) { return scores[b] - scores[a] || a - b; })[0];
    var lo = order.slice().sort(function (a, b) { return scores[a] - scores[b] || a - b; })[0];
    var split = null;
    pairs.forEach(function (p, i) { var d = Math.abs(p[0] - p[1]); if (d >= 4 && (!split || d > split.d)) split = { i: i, d: d, a: p[0], b: p[1] }; });
    var inner = avg([scores[0], scores[2], scores[3], scores[4]]);
    var outer = avg([scores[1], scores[5]]);
    var pr = PRACTICES.map(function (p, pi) { return answers[12 + pi]; });
    var plo = pr.indexOf(Math.min.apply(null, pr));
    var out = [];
    if (scores[hi] - scores[lo] < 1) {
      out.push(['Even all the way around', 'Your six parts sit within a point of each other, around ' + fmt(avg(scores)) + '. The Stoics would ask whether that evenness is steadiness or a reluctance to name what is hard. Which part did you hesitate on?']);
    } else {
      out.push(['Holding: ' + PARTS[hi].name, PARTS[hi].name + ' (' + PARTS[hi].gloss + ') is where your life is holding, at ' + fmt(scores[hi]) + '. What are you doing here that you could carry into ' + PARTS[lo].name + '?']);
      out.push(['Asking for attention: ' + PARTS[lo].name, PARTS[lo].name + ', at ' + fmt(scores[lo]) + '. ' + PARTS[lo].low]);
    }
    if (split) out.push(['A split inside ' + PARTS[split.i].name, 'Your two answers here are ' + split.d + ' points apart (' + split.a + ' and ' + split.b + '). A split inside one part is often where the real conversation is.']);
    if (outer - inner >= 1.5) {
      out.push(['Circumstances ahead of the inner life', 'You rate your health and footing (' + fmt(outer) + ') above your contentment, purpose, character and people (' + fmt(inner) + '). The Stoics would call the first group preferred indifferents and the second the good itself. The research leans their way: income, a job and a home predicted little about flourishing a year later.']);
    } else if (inner - outer >= 1.5) {
      out.push(['The inner life ahead of circumstances', 'Your contentment, purpose, character and people (' + fmt(inner) + ') run ahead of your health and footing (' + fmt(outer) + '). The Stoics would say you hold the part that matters most. The research adds a caution: health and money worry still weigh on how a life goes, so they deserve care too.']);
    } else {
      out.push(['Inner life and circumstances, side by side', 'Your inner life (' + fmt(inner) + ') and your health and footing (' + fmt(outer) + ') sit within a point and a half of each other.']);
    }
    out.push(['A practice to try: ' + PRACTICES[plo].name, PRACTICES[plo].tip]);
    return { scores: scores, hi: hi, lo: lo, blocks: out, kin: PARTS[lo].kin };
  }

  function drawChart(scores) {
    var cx = 180, cy = 180, R = 118, svg = '';
    var n = PARTS.length;
    for (var ring = 1; ring <= 5; ring++) svg += '<circle cx="' + cx + '" cy="' + cy + '" r="' + (R * ring / 5) + '" fill="none" stroke="#C4B8A8" stroke-width="' + (ring === 5 ? 1.2 : .7) + '"/>';
    var pts = [];
    PARTS.forEach(function (p, i) {
      var a = -Math.PI / 2 + i * 2 * Math.PI / n;
      var x = cx + Math.cos(a) * R, y = cy + Math.sin(a) * R;
      svg += '<line x1="' + cx + '" y1="' + cy + '" x2="' + x.toFixed(1) + '" y2="' + y.toFixed(1) + '" stroke="#C4B8A8" stroke-width=".7"/>';
      var r = R * Math.max(scores[i], 0.3) / 10;
      pts.push((cx + Math.cos(a) * r).toFixed(1) + ',' + (cy + Math.sin(a) * r).toFixed(1));
      var lx = cx + Math.cos(a) * (R + 30), ly = cy + Math.sin(a) * (R + 30);
      var anchor = Math.abs(Math.cos(a)) < .2 ? 'middle' : (Math.cos(a) > 0 ? 'start' : 'end');
      svg += '<text x="' + lx.toFixed(1) + '" y="' + (ly - 4).toFixed(1) + '" text-anchor="' + anchor + '" class="eu-lab">' + esc(p.name) + '</text>';
      svg += '<text x="' + lx.toFixed(1) + '" y="' + (ly + 16).toFixed(1) + '" text-anchor="' + anchor + '" class="eu-num">' + fmt(scores[i]) + '</text>';
    });
    svg += '<polygon points="' + pts.join(' ') + '" fill="#E8521A" fill-opacity=".22" stroke="#B83A14" stroke-width="2" stroke-linejoin="round"/>';
    pts.forEach(function (p) { var c = p.split(','); svg += '<circle cx="' + c[0] + '" cy="' + c[1] + '" r="4" fill="#B83A14"/>'; });
    return svg;
  }

  var last = null;
  function finish() {
    last = reading();
    $('chart').innerHTML = drawChart(last.scores);
    $('chart').setAttribute('aria-label', 'Your reading: ' + PARTS.map(function (p, i) { return p.name + ' ' + fmt(last.scores[i]); }).join(', '));
    var html = '<h3>Your reading</h3>';
    last.blocks.forEach(function (b) { html += '<div class="eu-block"><h4>' + esc(b[0]) + '</h4><p>' + esc(b[1]) + '</p></div>'; });
    html += '<p class="eu-kinline">' + esc(last.kin) + '</p>';
    $('read').innerHTML = html;
    $('ask').hidden = true;
    $('result').hidden = false;
    $('result').scrollIntoView({ behavior: matchReduce() ? 'auto' : 'smooth', block: 'start' });
    $('read').querySelector('h3').setAttribute('tabindex', '-1');
    $('read').querySelector('h3').focus({ preventScroll: true });
  }

  function matchReduce() { try { return matchMedia('(prefers-reduced-motion: reduce)').matches; } catch (e) { return false; } }

  function asText() {
    if (!last) return '';
    var t = 'My Eudaimonia Reflection reading\n';
    t += PARTS.map(function (p, i) { return p.name + ' (' + p.gloss + '): ' + fmt(last.scores[i]); }).join('\n') + '\n\n';
    last.blocks.forEach(function (b) { t += b[0] + '\n' + b[1] + '\n\n'; });
    t += 'forumplaybook.com/facilitate/eudaimonia/';
    return t;
  }

  $('back').addEventListener('click', function () { if (at > 0) { show(at - 1); focusFirst(); } });
  $('restart').addEventListener('click', function () {
    answers = new Array(QS.length); last = null;
    $('result').hidden = true; $('ask').hidden = false; $('copied').textContent = '';
    show(0); $('tool').scrollIntoView({ block: 'start' }); focusFirst();
  });
  $('copy').addEventListener('click', function () {
    var text = asText();
    var done = function () { $('copied').textContent = 'Copied. Paste it into your notes or bring it to your retreat.'; };
    var fallback = function () {
      var ta = document.createElement('textarea'); ta.value = text; ta.setAttribute('readonly', '');
      ta.style.position = 'absolute'; ta.style.left = '-9999px'; document.body.appendChild(ta); ta.select();
      try { document.execCommand('copy'); done(); } catch (e) { $('copied').textContent = 'Select the reading and copy it by hand.'; }
      document.body.removeChild(ta);
    };
    if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(text).then(done, fallback); else fallback();
  });

  show(0);
})();
