# Sorting Visualizer

See how six classic sorting algorithms really work. Bars light up as values are compared and moved, and counters show how much work each algorithm does. Good for students, interview practice and teaching.

**Live demo:** https://itsmefaijas.github.io/sorting-visualizer/

## Features

- Bubble, selection, insertion, merge, quick and heap sort
- Start from random, nearly sorted, reversed or few-unique data, 8 to 150 bars
- Play, pause, single step, speed control and optional sound
- Live counts of comparisons, swaps and writes, plus time and memory complexity and stability
- "Compare all" runs every algorithm on the same data and ranks them

## How it is built

Each algorithm is a JavaScript generator that yields its steps (`compare`, `swap`, `set`, `sorted`), so the same code drives the animation and the tests.

```js
const Sorts = require('./sorts.js');
Sorts.run('quick', [5, 2, 9, 1]); // { sorted: [1, 2, 5, 9], compares, swaps, ... }
```

## Run locally

Open `index.html`. Tests: `node --test`.

## License

MIT © Faijas Thacharakkal
