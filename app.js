(function () {
  'use strict';
  var S = window.Sorts, $ = function (id) { return document.getElementById(id); }, base = [], arr = [], gen = null, timer = null, cnt = {}, done = {}, ac = null;
  Object.keys(S.ALGOS).forEach(function (k) { var o = document.createElement('option'); o.value = k; o.textContent = S.ALGOS[k].name; $('algo').appendChild(o); });
  function bars() { return $('bars').children; }
  function draw() { var box = $('bars'), max = Math.max.apply(null, arr.concat(1)); box.textContent = ''; arr.forEach(function (v, i) { var b = document.createElement('i'); b.style.height = (v / max * 100) + '%'; if (done[i]) b.className = 'done'; box.appendChild(b); }); }
  function stats() {
    var a = S.ALGOS[$('algo').value], box = $('stats'); box.textContent = '';
    [['Comparisons', cnt.compare || 0], ['Swaps', cnt.swap || 0], ['Writes', cnt.set || 0], ['Time', a.time], ['Extra memory', a.space], ['Stable', a.stable ? 'Yes' : 'No']].forEach(function (x) { var d = document.createElement('div'), b = document.createElement('b'); b.textContent = x[1]; d.appendChild(b); d.appendChild(document.createTextNode(x[0])); box.appendChild(d); });
    $('about').textContent = a.about;
  }
  function reset(newData) { stop(); if (newData) base = S.data(+$('n').value, $('kind').value); arr = base.slice(); gen = S.ALGOS[$('algo').value].run(arr); cnt = {}; done = {}; $('nOut').textContent = $('n').value; draw(); stats(); $('play').textContent = 'Play'; }
  function beep(v) { if (!$('sound').checked) return; try { ac = ac || new (window.AudioContext || window.webkitAudioContext)(); var o = ac.createOscillator(), g = ac.createGain(); o.frequency.value = 200 + v * 8; g.gain.value = 0.03; o.connect(g); g.connect(ac.destination); o.start(); o.stop(ac.currentTime + 0.03); } catch (e) {} }
  function step() {
    if (!gen) return false; var x = gen.next(); if (x.done) { stop(); gen = null; for (var k = 0; k < arr.length; k++) done[k] = 1; draw(); $('play').textContent = 'Play'; return false; }
    var s = x.value, b = bars(); cnt[s.op] = (cnt[s.op] || 0) + 1;
    Array.prototype.forEach.call(b, function (el, i) { el.className = done[i] ? 'done' : ''; });
    var max = Math.max.apply(null, arr.concat(1));
    if (s.op === 'compare') { if (b[s.i]) b[s.i].className = 'cmp'; if (b[s.j]) b[s.j].className = 'cmp'; beep(arr[s.j]); }
    else if (s.op === 'swap') { [s.i, s.j].forEach(function (i) { if (b[i]) { b[i].style.height = (arr[i] / max * 100) + '%'; b[i].className = 'swp'; } }); }
    else if (s.op === 'set') { if (b[s.i]) { b[s.i].style.height = (arr[s.i] / max * 100) + '%'; b[s.i].className = 'swp'; } }
    else if (s.op === 'sorted') { done[s.i] = 1; if (b[s.i]) b[s.i].className = 'done'; }
    stats(); return true;
  }
  function stop() { clearInterval(timer); timer = null; }
  function play() {
    if (timer) { stop(); $('play').textContent = 'Play'; return; }
    if (!gen) reset(false);
    var sp = +$('speed').value, delay = Math.max(1, Math.round(400 / sp)), per = sp > 80 ? 4 : 1;
    timer = setInterval(function () { for (var k = 0; k < per; k++) if (!step()) return; }, delay); $('play').textContent = 'Pause';
  }
  $('play').onclick = play; $('step').onclick = function () { stop(); $('play').textContent = 'Play'; if (!gen) reset(false); step(); };
  $('shuffle').onclick = function () { reset(true); };
  ['algo'].forEach(function (k) { $(k).onchange = function () { reset(false); }; });
  ['kind', 'n'].forEach(function (k) { $(k).addEventListener('change', function () { reset(true); }); });
  $('n').addEventListener('input', function () { $('nOut').textContent = $('n').value; });
  $('speed').addEventListener('change', function () { if (timer) { stop(); play(); } });
  $('race').onclick = function () {
    var body = $('raceBody'); body.textContent = ''; $('raceBox').hidden = false;
    Object.keys(S.ALGOS).map(function (k) { return [k, S.run(k, base)]; }).sort(function (a, b) { return a[1].steps - b[1].steps; }).forEach(function (r) {
      var tr = document.createElement('tr'); [S.ALGOS[r[0]].name, r[1].compares, r[1].swaps + r[1].writes, r[1].steps].forEach(function (v) { var td = document.createElement('td'); td.textContent = v; tr.appendChild(td); }); body.appendChild(tr);
    });
  };
  reset(true);
})();
