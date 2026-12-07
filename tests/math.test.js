import test from "node:test";
import assert from "node:assert/strict";
import { mod, solveCongruence } from "../math/modular.js";
import { subtractionTable } from "../math/subtraction.js";

test("modular lessons distinguish inverses from equation solutions", () => {
  assert.equal(solveCongruence(3, 1, 7).inverse, 5);
  assert.deepEqual(solveCongruence(2, 1, 6).solutions, []);
  const multiple = solveCongruence(2, 4, 6);
  assert.equal(multiple.inverse, null);
  assert.deepEqual(multiple.solutions, [2, 5]);
  assert.deepEqual(solveCongruence(0, 0, 3).solutions, [0, 1, 2]);
  assert.throws(() => solveCongruence(3, 1, 1));
});

test("congruences match exhaustive search and return valid Bézout coefficients", () => {
  for (let m = 2; m <= 16; m++) {
    for (let a = -16; a <= 16; a++) {
      for (let b = -2; b <= 16; b++) {
        const expected = Array.from({ length: m }, (_, x) => x).filter(
          (x) => mod(a * x - b, m) === 0,
        );
        const result = solveCongruence(a, b, m);
        assert.deepEqual(result.solutions, expected);
        const [u, v] = result.coefficients;
        assert.equal(a * u + m * v, result.gcd);
      }
    }
  }
});

test("subtraction states choose an optimal move and handle no legal move", () => {
  const simple = subtractionTable(9, [3, 1]);
  assert.deepEqual(
    simple.map((row) => row.winning),
    [false, true, false, true, false, true, false, true, false, true],
  );
  assert.equal(simple[9].best, 1);
  assert.equal(subtractionTable(2, [3])[2].best, undefined);
  assert.equal(subtractionTable(4, [1, 2, 3])[4].winning, false);
  assert.throws(() => subtractionTable(9, [1, 1]));
});

test("Fermat steps agree with Euclid and reject unsupported inputs", async () => {
  const { fermatSteps } = await import("../math/inverse-steps.js");
  for (const p of [2, 3, 5, 7, 11, 13, 17, 19, 23, 29, 31]) {
    for (let a = 1; a < p; a++) {
      assert.equal(fermatSteps(a, p).inverse, solveCongruence(a, 1, p).inverse);
    }
  }
  assert.match(fermatSteps(5, 12).reason, /prime modulus/);
  assert.match(fermatSteps(7, 7).reason, /zero residue/);
});
