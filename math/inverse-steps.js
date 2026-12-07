import { mod } from "./modular.js";

export function fermatSteps(a, p) {
  if (p < 2) return { reason: "Fermat’s method needs a prime modulus." };
  for (let d = 2; d * d <= p; d++) {
    if (p % d === 0)
      return {
        reason: `Fermat’s method needs a prime modulus. ${p} is divisible by ${d}.`,
      };
  }
  let base = mod(a, p);
  if (base === 0) return { reason: "A zero residue has no inverse." };
  let result = 1;
  const steps = [];
  for (
    let exponent = p - 2;
    exponent > 0;
    exponent = Math.floor(exponent / 2)
  ) {
    const multiply = exponent % 2 === 1;
    if (multiply) result = (result * base) % p;
    steps.push({ exponent, base, multiply, result });
    base = (base * base) % p;
  }
  return { steps, inverse: result };
}
