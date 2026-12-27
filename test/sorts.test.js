const test = require('node:test');
const assert = require('node:assert/strict');
const S = require('../sorts.js');
const cases = [[], [1], [2, 1], [3, 3, 1, 2, 3], [5, 4, 3, 2, 1], Array.from({ length: 60 }, (_, i) => (i * 37) % 23)];
for (const name of Object.keys(S.ALGOS)) {
  test(name + ' sorts correctly', () => {
    for (const c of cases) assert.deepEqual(S.run(name, c).sorted, c.slice().sort((a, b) => a - b), JSON.stringify(c));
    const r = S.rng(name.length); for (const kind of ['random', 'nearly', 'reversed', 'few']) { const d = S.data(40, kind, r); assert.deepEqual(S.run(name, d).sorted, d.slice().sort((a, b) => a - b), kind); }
  });
}
test('step counts make sense', () => {
  const sorted = [1, 2, 3, 4, 5];
  assert.equal(S.run('bubble', sorted).swaps, 0); assert.equal(S.run('bubble', sorted).compares, 4);
  assert.equal(S.run('insertion', sorted).compares, 4);
  assert.equal(S.run('bubble', [5, 4, 3, 2, 1]).swaps, 10);
  assert.ok(S.run('merge', S.data(64, 'random', S.rng(1))).compares < S.run('bubble', S.data(64, 'random', S.rng(1))).compares);
  assert.equal(S.data(10, 'reversed', S.rng(2)).every((v, i, a) => !i || a[i - 1] >= v), true);
});
test('timeline replay matches a full run', () => {
  for (const name of Object.keys(S.ALGOS)) {
    const d = S.data(30, 'random', S.rng(7)), steps = S.trace(name, d), end = S.replay(d, steps, steps.length);
    assert.ok(S.isSorted(end.arr), name); assert.equal(Object.keys(end.done).length, 30, name);
    const mid = S.replay(d, steps, Math.floor(steps.length / 2)); assert.equal(mid.arr.length, 30);
    assert.equal(S.replay(d, steps, 0).last, null); assert.ok(S.PSEUDO[name], name);
  }
});
test('counting and radix compare nothing', () => {
  const d = S.data(50, 'random', S.rng(3));
  assert.equal(S.run('counting', d).compares, 0); assert.equal(S.run('radix', d).compares, 0);
  assert.ok(S.run('comb', d).compares < S.run('bubble', d).compares);
});
test('growth and own numbers', () => {
  const g = S.growth(['bubble', 'merge'], [10, 40, 80], 'random', 1);
  assert.equal(g.bubble.length, 3); assert.ok(g.bubble[2] > g.merge[2]); assert.ok(g.bubble[2] > g.bubble[0]);
  assert.deepEqual(S.parseList('5, 3 9;1'), { list: [5, 3, 9, 1] });
  assert.match(S.parseList('').error, /Type/); assert.match(S.parseList('1 2.5').error, /whole/); assert.match(S.parseList('4').error, /between/);
});
