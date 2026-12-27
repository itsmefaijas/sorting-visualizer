(function () {
  'use strict';
  var S = window.Sorts, $ = function (id) { return document.getElementById(id); }, base = [], timer = null, ac = null;
  var panes = [{ box: 'bars', info: 'c1', name: 'name1', sel: 'algo' }, { box: 'bars2', info: 'c2', name: 'name2', sel: 'algo2' }];
  Object.keys(S.ALGOS).forEach(function (k) { ['algo', 'algo2'].forEach(function (id) { var o = document.createElement('option'); o.value = k; o.textContent = S.ALGOS[k].name; $(id).appendChild(o); }); });
  function active() { return panes.filter(function (p) { return p.algo; }); }
  function prep() {
    panes[0].algo = $('algo').value; panes[1].algo = $('algo2').value || '';
    panes.forEach(function (p) { if (!p.algo) return; p.steps = S.trace(p.algo, base); p.state = S.replay(base, [], 0); p.pos = 0; $(p.name).textContent = S.ALGOS[p.algo].name; });
    $('pane2').hidden = !panes[1].algo; $('name1').hidden = !panes[1].algo;
    var len = Math.max.apply(null, active().map(function (p) { return p.steps.length; })); $('pos').max = len; $('pos').value = 0;
    draw(); stats();
  }
  function bar(p, v, i, max, cls) { var b = document.createElement('i'); b.style.height = (v / max * 100) + '%'; if (cls) b.className = cls; if ($('vals').checked && base.length <= 40) { var s = document.createElement('span'); s.textContent = v; b.appendChild(s); } return b; }
  function draw() {
    var max = Math.max.apply(null, base.concat(1));
    active().forEach(function (p) {
      var box = $(p.box), st = p.state, l = st.last; box.textContent = '';
      st.arr.forEach(function (v, i) { var c = st.done[i] ? 'done' : ''; if (l && (l.i === i || l.j === i)) c = l.op === 'compare' ? 'cmp' : l.op === 'read' ? 'read' : l.op === 'sorted' ? 'done' : 'swp'; box.appendChild(bar(p, v, i, max, c)); });
      var c = st.counts; $(p.info).textContent = c.compare + ' comparisons · ' + (c.swap + c.set) + ' moves' + (c.read ? ' · ' + c.read + ' reads' : '') + (p.pos >= p.steps.length ? ' · done ✓' : '');
    });
    var pos = +$('pos').value; $('posOut').textContent = pos + ' / ' + $('pos').max;
  }
  function stats() {
    var a = S.ALGOS[$('algo').value], box = $('stats'), c = panes[0].state ? panes[0].state.counts : {}; box.textContent = '';
    [['Comparisons', c.compare || 0], ['Swaps', c.swap || 0], ['Writes', c.set || 0], ['Time', a.time], ['Extra memory', a.space], ['Stable', a.stable ? 'Yes' : 'No']].forEach(function (x) { var d = document.createElement('div'), b = document.createElement('b'); b.textContent = x[1]; d.appendChild(b); d.appendChild(document.createTextNode(x[0])); box.appendChild(d); });
    $('about').textContent = a.about; $('pseudo').textContent = S.PSEUDO[$('algo').value] || '';
  }
  function seek(k) { active().forEach(function (p) { p.pos = Math.min(k, p.steps.length); p.state = S.replay(base, p.steps, p.pos); }); $('pos').value = k; draw(); stats(); }
  function advance(n) {
    var moved = false;
    active().forEach(function (p) {
      for (var k = 0; k < n && p.pos < p.steps.length; k++) {
        var s = p.steps[p.pos++], st = p.state; st.last = s; st.counts[s.op] = (st.counts[s.op] || 0) + 1; moved = true;
        if (s.op === 'swap') { var t = st.arr[s.i]; st.arr[s.i] = st.arr[s.j]; st.arr[s.j] = t; } else if (s.op === 'set') st.arr[s.i] = s.v; else if (s.op === 'sorted') st.done[s.i] = 1;
        if (p === panes[0] && s.op === 'compare') beep(st.arr[s.j]);
      }
      if (p.pos >= p.steps.length) { p.state.last = null; for (var i = 0; i < base.length; i++) p.state.done[i] = 1; }
    });
    $('pos').value = Math.max.apply(null, active().map(function (p) { return p.pos; }));
    draw(); stats(); return moved;
  }
  function reset(newData) { stop(); if (newData) base = S.data(+$('n').value, $('kind').value); $('nOut').textContent = base.length; prep(); $('play').textContent = 'Play'; }
  function beep(v) { if (!$('sound').checked) return; try { ac = ac || new (window.AudioContext || window.webkitAudioContext)(); var o = ac.createOscillator(), g = ac.createGain(); o.frequency.value = 200 + v * 8; g.gain.value = 0.03; o.connect(g); g.connect(ac.destination); o.start(); o.stop(ac.currentTime + 0.03); } catch (e) {} }
  function stop() { clearInterval(timer); timer = null; $('play').textContent = 'Play'; }
  function play() {
    if (timer) { stop(); return; }
    if (+$('pos').value >= +$('pos').max) seek(0);
    var sp = +$('speed').value, delay = Math.max(1, Math.round(400 / sp)), per = sp > 80 ? 4 : 1;
    timer = setInterval(function () { if (!advance(per)) stop(); }, delay); $('play').textContent = 'Pause';
  }
  $('play').onclick = play; $('step').onclick = function () { stop(); advance(1); };
  $('shuffle').onclick = function () { reset(true); };
  $('algo').onchange = function () { reset(false); }; $('algo2').onchange = function () { reset(false); };
  ['kind', 'n'].forEach(function (k) { $(k).addEventListener('change', function () { reset(true); }); });
  $('n').addEventListener('input', function () { $('nOut').textContent = $('n').value; });
  $('speed').addEventListener('change', function () { if (timer) { stop(); play(); } });
  $('vals').onchange = draw;
  $('pos').addEventListener('input', function () { stop(); seek(+$('pos').value); });
  $('useOwn').onclick = function () { var r = S.parseList($('own').value); if (r.error) { $('ownMsg').textContent = r.error; return; } $('ownMsg').textContent = r.list.length + ' numbers loaded.'; base = r.list; reset(false); };
  document.addEventListener('keydown', function (e) {
    if (/INPUT|SELECT|TEXTAREA/.test(e.target.tagName) && e.target.type !== 'range') return;
    if (e.key === ' ') { e.preventDefault(); play(); } else if (e.key === 'ArrowRight') { e.preventDefault(); stop(); advance(1); } else if (e.key === 'ArrowLeft') { e.preventDefault(); stop(); seek(Math.max(0, +$('pos').value - 1)); }
  });
  $('race').onclick = function () {
    var body = $('raceBody'); body.textContent = ''; $('raceBox').hidden = false;
    Object.keys(S.ALGOS).map(function (k) { return [k, S.run(k, base)]; }).sort(function (a, b) { return a[1].steps - b[1].steps; }).forEach(function (r) {
      var tr = document.createElement('tr'); [S.ALGOS[r[0]].name, r[1].compares, r[1].swaps + r[1].writes, r[1].steps].forEach(function (v) { var td = document.createElement('td'); td.textContent = v; tr.appendChild(td); }); body.appendChild(tr);
    });
  };
  var COLORS = ['#e74c3c', '#e67e22', '#f1c40f', '#27ae60', '#1abc9c', '#3498db', '#9b59b6', '#34495e', '#e84393', '#00b894', '#6c5ce7'];
  $('gDraw').onclick = function () {
    var names = Object.keys(S.ALGOS), sizes = [10, 30, 50, 75, 100, 125, 150], g = S.growth(names, sizes, $('kind').value, 5), max = 1;
    names.forEach(function (n) { g[n].forEach(function (v) { if (v > max) max = v; }); });
    var W = 600, H = 300, ns = 'http://www.w3.org/2000/svg', svg = document.createElementNS(ns, 'svg'); svg.setAttribute('viewBox', '0 0 ' + W + ' ' + H); svg.setAttribute('role', 'img'); svg.setAttribute('aria-label', 'Steps needed as the list grows');
    function x(i) { return 40 + i / (sizes.length - 1) * (W - 60); } function y(v) { return H - 30 - v / max * (H - 50); }
    var axis = document.createElementNS(ns, 'path'); axis.setAttribute('d', 'M40 10V' + (H - 30) + 'H' + (W - 20)); axis.setAttribute('class', 'axis'); svg.appendChild(axis);
    sizes.forEach(function (n, i) { var t = document.createElementNS(ns, 'text'); t.setAttribute('x', x(i)); t.setAttribute('y', H - 10); t.setAttribute('text-anchor', 'middle'); t.textContent = n; svg.appendChild(t); });
    var lg = $('glegend'); lg.textContent = '';
    names.forEach(function (n, k) { var pl = document.createElementNS(ns, 'polyline'); pl.setAttribute('points', g[n].map(function (v, i) { return x(i) + ',' + y(v); }).join(' ')); pl.setAttribute('fill', 'none'); pl.setAttribute('stroke', COLORS[k % COLORS.length]); pl.setAttribute('stroke-width', '2'); var tt = document.createElementNS(ns, 'title'); tt.textContent = S.ALGOS[n].name + ': ' + g[n][g[n].length - 1] + ' steps for 150 values'; pl.appendChild(tt); svg.appendChild(pl);
      var sp = document.createElement('span'), dot = document.createElement('i'); dot.style.background = COLORS[k % COLORS.length]; sp.appendChild(dot); sp.appendChild(document.createTextNode(S.ALGOS[n].name + ' ' + g[n][g[n].length - 1])); lg.appendChild(sp); });
    $('growth').textContent = ''; $('growth').appendChild(svg);
  };
  reset(true);
})();
