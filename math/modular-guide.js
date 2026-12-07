const mi = (value) => `<mi>${value}</mi>`;
const mn = (value) => `<mn>${value}</mn>`;
const mo = (value) => `<mo>${value}</mo>`;
const parens = (body) => mo("(") + body + mo(")");
const mod = mi("mod");
const a = mi("a"),
  b = mi("b"),
  m = mi("m"),
  x = mi("x"),
  u = mi("u"),
  v = mi("v"),
  d = mi("d");
const reduced = (body) => body + mod + m;
const inverse = `<msup>${a}<mrow>${mo("−")}${mn(1)}</mrow></msup>`;
const gcd = (left, right) => mi("gcd") + parens(left + mo(",") + right);
const formula = (body) => `<math display="block"><mrow>${body}</mrow></math>`;
const identity = (operator) => {
  const op = mo(operator);
  const operand = (value) => parens(reduced(value));
  return (
    reduced(parens(a + op + b)) +
    mo("=") +
    reduced(parens(operand(a) + op + operand(b)))
  );
};

function formulaCard(title, math, explanation) {
  return `<article class="math-formula">
    <h3>${title}</h3>
    <div class="math-scroll">${math}</div>
    <details><summary>Explain ${title.toLowerCase()}</summary>${explanation}</details>
  </article>`;
}

const operations = [
  {
    title: "Addition",
    math: formula(identity("+")),
    explanation:
      "<p>Replacing a number with its remainder subtracts a multiple of the modulus. Adding the two remainders therefore preserves the final remainder. Example: <code>(14 + 11) mod 6 = 1</code> and <code>(2 + 5) mod 6 = 1</code>.</p>",
  },
  {
    title: "Subtraction",
    math: formula(identity("−")),
    explanation:
      "<p>Removing multiples of the modulus from either operand changes the difference by a multiple of the modulus. Example: <code>(14 − 11) mod 6 = 3</code>. The smaller calculation gives <code>2 − 5 = −3</code>, which also represents 3 modulo 6. If your language’s remainder operator returns −3, add 6 to get the residue in the range 0 to 5.</p>",
  },
  {
    title: "Multiplication",
    math: formula(identity("×")),
    explanation:
      "<p>Replacing 14 by 2 subtracts 12. When you multiply by 11, the product changes by <code>12 × 11</code>, still a multiple of 6. Replacing 11 by 5 also changes the product by a multiple of 6. So <code>14 × 11 = 154</code> and <code>2 × 5 = 10</code> both leave remainder 4. This is why you can reduce after every multiplication in a contest solution.</p>",
  },
  {
    title: "Division (modular inverse)",
    math:
      formula(
        a +
          x +
          mo("≡") +
          b +
          parens(mod + m) +
          `<mover>${mo("⟹")}<mrow>${gcd(a, m)}${mo("=")}${mn(1)}</mrow></mover>` +
          x +
          mo("≡") +
          a +
          mo("×") +
          inverse +
          parens(mod + m),
      ) +
      formula(
        a +
          mo("×") +
          inverse +
          mo("≡") +
          mn(1) +
          parens(mod + m) +
          mo("⟺") +
          gcd(a, m) +
          mo("=") +
          mn(1),
      ),
    explanation: `<p>In this formula, <code>a</code> is the multiplier you need to undo and <code>b</code> is the stored remainder. The division formula applies when <code>gcd(a, m) = 1</code>. Modulo 6, <code>2 × 2</code> and <code>2 × 5</code> both leave remainder 4. The remainder 4 alone can’t tell you which input you started with.</p>
      <p>When the denominator has an inverse, multiply by that inverse to recover a unique residue. Modulo 7, the inverse of 2 is 4. Multiplying both sides of <code>2x ≡ 3 (mod 7)</code> by 4 gives <code>x ≡ 12 ≡ 5 (mod 7)</code>.</p>`,
  },
];

export const modularGuide = `
  <section class="math-card math-explanation modular-guide" aria-labelledby="modular-basics">
    <h2 id="modular-basics" tabindex="-1">Modular arithmetic formulas</h2>
    <p>Reduce after each addition, subtraction, or multiplication. For division, first check whether the denominator has an inverse.</p>
    <div class="math-formulas">
      ${operations.map(({ title, math, explanation }) => formulaCard(title, math, explanation)).join("")}
      ${formulaCard(
        "Prime moduli",
        formula(
          mi("p") +
            mi("prime") +
            mo(",") +
            mn(1) +
            mo("≤") +
            a +
            mo("<") +
            mi("p") +
            mo("⟹") +
            gcd(a, mi("p")) +
            mo("=") +
            mn(1),
        ),
        `
        <p><code>10<sup>9</sup> + 7 = 1,000,000,007</code> is a common contest modulus. It is prime, so every nonzero residue has an inverse. A denominator divisible by the prime has remainder 0 and has no inverse. For a composite modulus, check whether the denominator and modulus are coprime.</p>
        <p>The inverse of 2 modulo <code>1,000,000,007</code> is <code>500,000,004</code> because doubling it gives <code>1,000,000,008</code>, which leaves remainder 1. That’s what you multiply by to divide by 2. The visualizer uses moduli 6 and 7 so you can see each input and output.</p>`,
      )}
    </div>
  </section>

`;

export const modularGlossary = `
  <section class="math-card math-explanation modular-glossary" aria-labelledby="modular-terms">
    <h2 id="modular-terms" tabindex="-1">Glossary</h2>
    <dl class="math-glossary">
      <div><dt>Modulus</dt><dd>The number you divide by to find a remainder. In <code>14 mod 6</code>, the modulus is 6.</dd></div>
      <div><dt>Residue</dt><dd>The remainder representing a number, usually between 0 and <code>m − 1</code>. The residue of 14 modulo 6 is 2.</dd></div>
      <div><dt>Congruence (≡)</dt><dd>Two numbers are congruent modulo <code>m</code> if they leave the same remainder. For example, <code>14 ≡ 2 (mod 6)</code>.</dd></div>
      <div><dt>Greatest common divisor (gcd)</dt><dd>The largest positive integer that divides both numbers. Two numbers are <strong>coprime</strong> when their gcd is 1.</dd></div>
      <div><dt>Prime and composite</dt><dd>A prime has exactly two positive divisors, 1 and itself. A composite number has more than two. The number 1 is neither.</dd></div>
      <div><dt>Binary exponentiation</dt><dd>Compute a power by halving the exponent and squaring the base. Multiply the running result whenever the exponent is odd.</dd></div>
      <div><dt>Bézout’s identity</dt><dd>A way to express a gcd as a sum of multiples. For example, <code>2 × (−3) + 7 × 1 = 1</code>.</dd></div>
      <div><dt>Modular inverse</dt><dd>The number you multiply by to undo multiplication. The inverse of <code>d</code> modulo <code>m</code> is a number <code>u</code> with <code>du ≡ 1 (mod m)</code>.</dd></div>
    </dl>
  </section>
`;
