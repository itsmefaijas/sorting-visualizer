/* Sorting algorithms as step generators. Browser: window.Sorts. Node: require('./sorts.js').
   Each yields {op:'compare', i, j} | {op:'swap', i, j} | {op:'set', i, v} | {op:'sorted', i} on a working copy. */
(function (root, factory) {
  if (typeof module === 'object' && module.exports) module.exports = factory();
  else root.Sorts = factory();
})(typeof self !== 'undefined' ? self : this, function () {
  'use strict';
  function swap(a, i, j) { var t = a[i]; a[i] = a[j]; a[j] = t; }
  var ALGOS = {
    bubble: { name: 'Bubble sort', time: 'O(n²)', space: 'O(1)', stable: true, about: 'Walks the list again and again, swapping neighbours that are in the wrong order. The largest values bubble to the end.',
      run: function* (a) { var n = a.length; for (var i = 0; i < n - 1; i++) { var swapped = false; for (var j = 0; j < n - 1 - i; j++) { yield { op: 'compare', i: j, j: j + 1 }; if (a[j] > a[j + 1]) { swap(a, j, j + 1); swapped = true; yield { op: 'swap', i: j, j: j + 1 }; } } yield { op: 'sorted', i: n - 1 - i }; if (!swapped) break; } for (var k = 0; k < n; k++) yield { op: 'sorted', i: k }; } },
    selection: { name: 'Selection sort', time: 'O(n²)', space: 'O(1)', stable: false, about: 'Finds the smallest remaining value and moves it to the front, one position at a time.',
      run: function* (a) { var n = a.length; for (var i = 0; i < n - 1; i++) { var m = i; for (var j = i + 1; j < n; j++) { yield { op: 'compare', i: m, j: j }; if (a[j] < a[m]) m = j; } if (m !== i) { swap(a, i, m); yield { op: 'swap', i: i, j: m }; } yield { op: 'sorted', i: i }; } yield { op: 'sorted', i: n - 1 }; } },
    insertion: { name: 'Insertion sort', time: 'O(n²), O(n) when nearly sorted', space: 'O(1)', stable: true, about: 'Takes each value and slides it left into its place among the values already sorted, like sorting cards in your hand.',
      run: function* (a) { for (var i = 1; i < a.length; i++) { var j = i; while (j > 0) { yield { op: 'compare', i: j - 1, j: j }; if (a[j - 1] > a[j]) { swap(a, j - 1, j); yield { op: 'swap', i: j - 1, j: j }; j--; } else break; } } for (var k = 0; k < a.length; k++) yield { op: 'sorted', i: k }; } },
    merge: { name: 'Merge sort', time: 'O(n log n)', space: 'O(n)', stable: true, about: 'Splits the list in halves until each part has one value, then merges the sorted parts back together.',
      run: function* (a) {
        function* ms(lo, hi) { if (hi - lo < 1) return; var mid = (lo + hi) >> 1; yield* ms(lo, mid); yield* ms(mid + 1, hi); var L = a.slice(lo, mid + 1), R = a.slice(mid + 1, hi + 1), i = 0, j = 0, k = lo;
          while (i < L.length && j < R.length) { yield { op: 'compare', i: lo + i, j: mid + 1 + j }; if (L[i] <= R[j]) { a[k] = L[i++]; } else { a[k] = R[j++]; } yield { op: 'set', i: k, v: a[k] }; k++; }
          while (i < L.length) { a[k] = L[i++]; yield { op: 'set', i: k, v: a[k] }; k++; } while (j < R.length) { a[k] = R[j++]; yield { op: 'set', i: k, v: a[k] }; k++; } }
        yield* ms(0, a.length - 1); for (var k = 0; k < a.length; k++) yield { op: 'sorted', i: k };
      } },
    quick: { name: 'Quick sort', time: 'O(n log n) on average, O(n²) worst', space: 'O(log n)', stable: false, about: 'Picks a pivot, moves smaller values to its left and larger ones to its right, then sorts each side the same way.',
      run: function* (a) {
        function* qs(lo, hi) { if (lo >= hi) { if (lo === hi) yield { op: 'sorted', i: lo }; return; } var p = a[hi], i = lo;
          for (var j = lo; j < hi; j++) { yield { op: 'compare', i: j, j: hi }; if (a[j] < p) { if (i !== j) { swap(a, i, j); yield { op: 'swap', i: i, j: j }; } i++; } }
          if (i !== hi) { swap(a, i, hi); yield { op: 'swap', i: i, j: hi }; } yield { op: 'sorted', i: i }; yield* qs(lo, i - 1); yield* qs(i + 1, hi); }
        yield* qs(0, a.length - 1);
      } },
    heap: { name: 'Heap sort', time: 'O(n log n)', space: 'O(1)', stable: false, about: 'Builds a max-heap so the largest value is on top, swaps it to the end, and repeats with the rest.',
      run: function* (a) {
        var n = a.length;
        function* sift(i, size) { while (true) { var l = 2 * i + 1, r = l + 1, m = i; if (l < size) { yield { op: 'compare', i: l, j: m }; if (a[l] > a[m]) m = l; } if (r < size) { yield { op: 'compare', i: r, j: m }; if (a[r] > a[m]) m = r; } if (m === i) return; swap(a, i, m); yield { op: 'swap', i: i, j: m }; i = m; } }
        for (var i = (n >> 1) - 1; i >= 0; i--) yield* sift(i, n);
        for (var e = n - 1; e > 0; e--) { swap(a, 0, e); yield { op: 'swap', i: 0, j: e }; yield { op: 'sorted', i: e }; yield* sift(0, e); }
        if (n) yield { op: 'sorted', i: 0 };
      } }
  };
  ALGOS.cocktail = { name: 'Cocktail shaker sort', time: 'O(n²)', space: 'O(1)', stable: true, about: 'Bubble sort that goes both ways: forward to push the largest value to the end, then back to bring the smallest to the front.',
    run: function* (a) { var lo = 0, hi = a.length - 1, sw = true; while (sw && lo < hi) { sw = false; for (var j = lo; j < hi; j++) { yield { op: 'compare', i: j, j: j + 1 }; if (a[j] > a[j + 1]) { swap(a, j, j + 1); sw = true; yield { op: 'swap', i: j, j: j + 1 }; } } yield { op: 'sorted', i: hi }; hi--; for (var k = hi; k > lo; k--) { yield { op: 'compare', i: k - 1, j: k }; if (a[k - 1] > a[k]) { swap(a, k - 1, k); sw = true; yield { op: 'swap', i: k - 1, j: k }; } } yield { op: 'sorted', i: lo }; lo++; } for (var m = 0; m < a.length; m++) yield { op: 'sorted', i: m }; } };
  ALGOS.comb = { name: 'Comb sort', time: 'O(n²) worst, much faster in practice', space: 'O(1)', stable: false, about: 'Like bubble sort, but compares values far apart first and shrinks the gap each pass, so small values near the end move quickly.',
    run: function* (a) { var gap = a.length, done = false; while (!done) { gap = Math.floor(gap / 1.3); if (gap <= 1) { gap = 1; done = true; } for (var i = 0; i + gap < a.length; i++) { yield { op: 'compare', i: i, j: i + gap }; if (a[i] > a[i + gap]) { swap(a, i, i + gap); done = false; yield { op: 'swap', i: i, j: i + gap }; } } } for (var k = 0; k < a.length; k++) yield { op: 'sorted', i: k }; } };
  ALGOS.shell = { name: 'Shell sort', time: 'about O(n^1.3) with these gaps', space: 'O(1)', stable: false, about: 'Insertion sort on values a gap apart, with the gap getting smaller (701, 301, 132, 57, 23, 10, 4, 1) until it is a plain insertion sort on a nearly sorted list.',
    run: function* (a) { var gaps = [701, 301, 132, 57, 23, 10, 4, 1]; for (var g = 0; g < gaps.length; g++) { var gap = gaps[g]; for (var i = gap; i < a.length; i++) { var j = i; while (j >= gap) { yield { op: 'compare', i: j - gap, j: j }; if (a[j - gap] > a[j]) { swap(a, j - gap, j); yield { op: 'swap', i: j - gap, j: j }; j -= gap; } else break; } } } for (var k = 0; k < a.length; k++) yield { op: 'sorted', i: k }; } };
  ALGOS.counting = { name: 'Counting sort', time: 'O(n + k), k = largest value', space: 'O(k)', stable: true, about: 'Does not compare at all: counts how many times each value appears, then writes the values back in order. Only works for whole numbers in a small range.',
    run: function* (a) { if (!a.length) return; var max = Math.max.apply(null, a), c = new Array(max + 1).fill(0); for (var i = 0; i < a.length; i++) { c[a[i]]++; yield { op: 'read', i: i }; } var k = 0; for (var v = 0; v <= max; v++) while (c[v]-- > 0) { a[k] = v; yield { op: 'set', i: k, v: v }; yield { op: 'sorted', i: k }; k++; } } };
  ALGOS.radix = { name: 'Radix sort (LSD)', time: 'O(d · n), d = digits', space: 'O(n)', stable: true, about: 'Sorts by the last digit, then the tens digit, then the hundreds, keeping the order from the step before each time. No comparisons.',
    run: function* (a) { if (!a.length) return; var max = Math.max.apply(null, a); for (var exp = 1; Math.floor(max / exp) > 0; exp *= 10) { var buckets = [[], [], [], [], [], [], [], [], [], []]; for (var i = 0; i < a.length; i++) { buckets[Math.floor(a[i] / exp) % 10].push(a[i]); yield { op: 'read', i: i }; } var k = 0; for (var b = 0; b < 10; b++) for (var j = 0; j < buckets[b].length; j++) { a[k] = buckets[b][j]; yield { op: 'set', i: k, v: a[k] }; k++; } } for (var m = 0; m < a.length; m++) yield { op: 'sorted', i: m }; } };
  var PSEUDO = {
    bubble: 'repeat\n  for each pair (j, j+1)\n    if a[j] > a[j+1]: swap them\nuntil no swaps',
    selection: 'for i from 0 to n-2\n  m = index of smallest in a[i..]\n  swap a[i] and a[m]',
    insertion: 'for i from 1 to n-1\n  j = i\n  while j > 0 and a[j-1] > a[j]\n    swap a[j-1], a[j]; j = j-1',
    merge: 'sort(lo, hi):\n  if lo >= hi: return\n  mid = (lo+hi)/2\n  sort(lo, mid); sort(mid+1, hi)\n  merge the two sorted halves',
    quick: 'sort(lo, hi):\n  pivot = a[hi]\n  move values < pivot to the left\n  put pivot after them at p\n  sort(lo, p-1); sort(p+1, hi)',
    heap: 'build a max-heap\nfor end from n-1 down to 1\n  swap a[0] and a[end]\n  sift a[0] down in a[0..end-1]',
    cocktail: 'repeat\n  bubble forward (largest to the end)\n  bubble backward (smallest to the front)\nuntil no swaps',
    comb: 'gap = n\nrepeat\n  gap = gap / 1.3\n  compare a[i], a[i+gap]; swap if needed\nuntil gap = 1 and no swaps',
    shell: 'for gap in 701, 301, 132, 57, 23, 10, 4, 1\n  insertion sort on values gap apart',
    counting: 'count[v] = how many times v appears\nfor v from 0 to max\n  write v count[v] times',
    radix: 'for each digit, ones then tens then hundreds\n  put values in 10 buckets by that digit\n  read the buckets back in order'
  };
  /** every step of a run, for the timeline */
  function trace(name, arr) { var a = arr.slice(), g = ALGOS[name].run(a), out = [], x; while (!(x = g.next()).done) { var s = x.value; out.push(s.op === 'swap' ? { op: 'swap', i: s.i, j: s.j } : s.op === 'set' ? { op: 'set', i: s.i, v: s.v } : { op: s.op, i: s.i, j: s.j }); } return out; }
  /** state after the first k steps: values, which bars are done, counts and the last step */
  function replay(arr, steps, k) {
    var a = arr.slice(), done = {}, c = { compare: 0, swap: 0, set: 0, read: 0 }, last = null;
    for (var n = 0; n < Math.min(k, steps.length); n++) { var s = steps[n]; last = s; c[s.op] = (c[s.op] || 0) + 1; if (s.op === 'swap') swap(a, s.i, s.j); else if (s.op === 'set') a[s.i] = s.v; else if (s.op === 'sorted') done[s.i] = 1; }
    return { arr: a, done: done, counts: c, last: last };
  }
  /** how the work grows with n: { name: [steps at each size] } on the same kind of data */
  function growth(names, sizes, kind, seed) { var out = {}; names.forEach(function (nm) { out[nm] = sizes.map(function (n) { var r = run(nm, data(n, kind, rng(seed + n))); return r.compares + r.swaps + r.writes; }); }); return out; }
  /** your own numbers: "5, 3 9 1" → [5, 3, 9, 1]; whole numbers 1–999 */
  function parseList(text) { var nums = String(text || '').split(/[\s,;]+/).filter(Boolean).map(Number); if (!nums.length) return { error: 'Type some numbers, for example 5, 3, 9, 1.' }; if (nums.some(function (n) { return !Number.isInteger(n) || n < 1 || n > 999; })) return { error: 'Use whole numbers from 1 to 999.' }; if (nums.length < 2 || nums.length > 150) return { error: 'Use between 2 and 150 numbers.' }; return { list: nums }; }
  function isSorted(a) { for (var i = 1; i < a.length; i++) if (a[i - 1] > a[i]) return false; return true; }
  /** run to the end; returns {sorted, compares, swaps, writes, steps} */
  function run(name, arr) { var a = arr.slice(), c = 0, s = 0, w = 0, n = 0, g = ALGOS[name].run(a), x; while (!(x = g.next()).done) { n++; if (x.value.op === 'compare') c++; else if (x.value.op === 'swap') s++; else if (x.value.op === 'set') w++; } return { sorted: a, compares: c, swaps: s, writes: w, steps: n }; }
  function rng(seed) { var s = (seed >>> 0) || 1; return function () { s ^= s << 13; s >>>= 0; s ^= s >>> 17; s ^= s << 5; s >>>= 0; return s / 4294967296; }; }
  /** kinds: random, nearly, reversed, few (few unique values) */
  function data(n, kind, r) {
    r = r || Math.random; var a = [], i;
    for (i = 0; i < n; i++) a.push(kind === 'few' ? (1 + Math.floor(r() * 5)) * 20 : 5 + Math.floor(r() * 95));
    if (kind === 'nearly' || kind === 'reversed') { a.sort(function (x, y) { return x - y; }); if (kind === 'reversed') a.reverse(); else for (i = 0; i < Math.max(1, n / 10); i++) swap(a, Math.floor(r() * n), Math.floor(r() * n)); }
    return a;
  }
  return { ALGOS: ALGOS, PSEUDO: PSEUDO, run: run, data: data, rng: rng, trace: trace, replay: replay, growth: growth, parseList: parseList, isSorted: isSorted };
});
