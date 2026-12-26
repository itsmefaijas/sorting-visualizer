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
