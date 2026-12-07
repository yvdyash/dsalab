export const mod = (value, modulus) => ((value % modulus) + modulus) % modulus;

export function solveCongruence(a, b, m) {
  if (
    !Number.isInteger(m) ||
    m < 2 ||
    m > 32 ||
    [a, b].some((value) => !Number.isInteger(value) || Math.abs(value) > 1e6)
  ) {
    throw Error(
      "Use a modulus from 2 to 32 and integers from −1,000,000 to 1,000,000 for a and b.",
    );
  }
  const multiplier = mod(a, m);
  const steps = [];
  let [previous, remainder] = [m, multiplier];
  let [u0, u1, v0, v1] = [0, 1, 1, 0];
  while (remainder !== 0) {
    const quotient = Math.floor(previous / remainder);
    const next = previous % remainder;
    steps.push({
      dividend: previous,
      divisor: remainder,
      quotient,
      remainder: next,
      coefficient: u0 - quotient * u1,
    });
    [previous, remainder] = [remainder, next];
    [u0, u1] = [u1, u0 - quotient * u1];
    [v0, v1] = [v1, v0 - quotient * v1];
  }
  const gcd = previous;
  const reducedModulus = m / gcd;
  const first = mod(u0 * (b / gcd), reducedModulus);
  return {
    multiplier,
    rhs: mod(b, m),
    gcd,
    steps,
    coefficients: [u0, v0 - u0 * Math.floor(a / m)],
    inverse: gcd === 1 ? mod(u0, m) : null,
    solutions:
      b % gcd === 0
        ? Array.from({ length: gcd }, (_, i) => first + i * reducedModulus)
        : [],
    mapping: Array.from({ length: m }, (_, x) => mod(multiplier * x, m)),
  };
}
