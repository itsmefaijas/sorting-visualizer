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
  return { ALGOS: ALGOS, run: run, data: data, rng: rng };
});
