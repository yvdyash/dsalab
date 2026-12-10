import assert from "node:assert/strict";
import test from "node:test";
import { lessons } from "../dp/lessons.js";
import { dpTrace, traceState } from "../dp/trace.js";

const fixtures = {
  factorial: [
    1, 1, 2, 6, 24, 120, 720, 5040, 40320, 362880, 3628800, 39916800, 479001600,
  ],
  fibonacci: [0, 1, 1, 2, 3, 5, 8, 13, 21, 34, 55, 89, 144],
};

test("DP approaches agree for every supported input", () => {
  for (const [id, lesson] of Object.entries(lessons)) {
    for (const method of lesson.methods) {
      for (let n = 0; n <= lesson.max; n++) {
        const { events } = dpTrace(lesson, method, n);
        assert.equal(
          events.at(-1).value,
          fixtures[id][n],
          `${id} ${method} n=${n}`,
        );
        assert.deepEqual(traceState(events, events.length - 1).stack, []);
      }
    }
  }
});

test("Fibonacci records actual calls, memo hits, cached zero, and earlier table dependencies", () => {
  const lesson = lessons.fibonacci;
  const recursive = dpTrace(lesson, "recursive", 8);
  const memo = dpTrace(lesson, "memo", 8);
  const table = dpTrace(lesson, "table", 8);
  const recursionState = traceState(
    recursive.events,
    recursive.events.length - 1,
  );
  const memoState = traceState(memo.events, memo.events.length - 1);

  assert.equal(recursionState.entries, 67);
  assert.equal(memoState.entries, 15);
  assert.equal(memoState.hits, 6);
  assert.equal(memoState.table.size, 9);
  assert.equal(
    dpTrace(lesson, "memo", 4).events.find(
      (e) => e.kind === "write" && e.state === 0,
    ).value,
    0,
  );
  const ready = new Set();
  for (const event of table.events.filter(({ kind }) => kind === "write")) {
    assert(event.dependencies.every((index) => ready.has(index)));
    ready.add(event.state);
  }
});
