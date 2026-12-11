import assert from "node:assert/strict";
import test from "node:test";
import { lessons } from "../dp/lessons.js";
import { parseHeights } from "../dp/jump-lessons.js";
import { dpTrace, traceState } from "../dp/trace.js";

const fixtures = {
  factorial: [
    1, 1, 2, 6, 24, 120, 720, 5040, 40320, 362880, 3628800, 39916800, 479001600,
  ],
  fibonacci: [0, 1, 1, 2, 3, 5, 8, 13, 21, 34, 55, 89, 144],
  stairs: [1, 1, 2, 3, 5, 8, 13, 21, 34, 55, 89, 144, 233],
};

test("DP approaches agree for every supported input", () => {
  for (const [id, expected] of Object.entries(fixtures)) {
    const lesson = lessons[id];
    for (const method of lesson.methods) {
      for (let n = 0; n <= lesson.max; n++) {
        const { events } = dpTrace(lesson, method, n);
        assert.equal(
          events.at(-1).value,
          expected[n],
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

test("Frog 1 combines predecessor and jump costs, and records the minimum route", () => {
  const lesson = lessons["frog-1"];
  for (const [heights, minimum, previous] of [
    [[10, 30, 40, 20], 30, 1],
    [[10, 30, 11, 25], 15, 2],
    [[7, 7], 0, 0],
  ]) {
    for (const method of lesson.methods) {
      const { events } = dpTrace(lesson, method, heights);
      const final = events.length - 1;
      assert.equal(events[final].value, minimum);
      const step = traceState(events, final).decisions.get(heights.length - 1);
      assert.equal(step.previous, previous);
      assert.equal(
        step.value,
        Math.min(...step.choices.map((choice) => choice.total)),
      );
    }
  }
  assert.deepEqual(parseHeights("10, 30 40\n20"), [10, 30, 40, 20]);
  for (const invalid of ["", "8", "2 0", "2 10001", "2 x", "1.5 2"]) {
    assert.throws(() => parseHeights(invalid));
  }
});
