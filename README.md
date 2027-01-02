# Sorting Visualizer

See how eleven sorting algorithms really work. Bars light up as values are compared and moved, and counters show how much work each algorithm does. Good for students, interview practice and teaching.

**Live demo:** https://itsmefaijas.github.io/sorting-visualizer/

## Features

- Bubble, selection, insertion, merge, quick, heap, cocktail shaker, comb, shell, counting and radix sort
- A timeline you can drag to any step, and step back with ←; Space plays or pauses, → steps forward
- Race two algorithms side by side on the same data
- Sort your own numbers, show the values on the bars, and read the steps of each algorithm in plain pseudocode
- A chart of how the work grows from 10 to 150 values for every algorithm
- Start from random, nearly sorted, reversed or few-unique data, 8 to 150 bars
- Play, pause, single step, speed control and optional sound
- Live counts of comparisons, swaps and writes, plus time and memory complexity and stability
- "Compare all" runs every algorithm on the same data and ranks them

## How it is built

Each algorithm is a JavaScript generator that yields its steps (`compare`, `swap`, `set`, `read`, `sorted`), so the same code drives the animation and the tests.

```js
const Sorts = require('./sorts.js');
Sorts.run('quick', [5, 2, 9, 1]); // { sorted: [1, 2, 5, 9], compares, swaps, ... }
```

## Run locally

Open `index.html`. Tests: `node --test`.

## License

MIT © Faijas · AutoTechServe
