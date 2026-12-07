import { modularGuide, modularGlossary } from "./modular-guide.js?v=5";

export const modularLayout = `
  <header class="modular-hero">
    <div>
      <h1>Modular Arithmetic</h1>
      <p>Count huge answers without storing huge numbers. Learn what you can do with remainders and how to handle division in contest code.</p>
    </div>
    <div class="modular-example" aria-label="Example of a large contest answer">
      <span>Choose any subset of 100 items</span>
      <strong>2<sup>100</sup> choices</strong>
      <span>Modulo <code>10<sup>9</sup> + 7</code>, print <strong>976371285</strong>.</span>
    </div>
  </header>

  <nav class="modular-jumps" aria-label="On this page">
    <button type="button" data-jump="modular-basics">Arithmetic rules</button>
    <button type="button" data-jump="modular-practice">Worked example</button>
    <button type="button" data-jump="modular-lab">Visualizer</button>
    <button type="button" data-jump="modular-code">Implementation</button>
    <button type="button" data-jump="modular-terms">Glossary</button>
  </nav>

  <section class="math-card modular-intro">
    <h2>Why contests ask for a remainder</h2>
    <p>A problem might ask how many subsets, paths, or arrangements are possible. The exact count can quickly exceed what a 64-bit integer can hold. If the statement says “print the answer modulo <code>m</code>,” report only the remainder from <code>0</code> to <code>m − 1</code>. In the subset example, you can double the count for each item and reduce after every step.</p>
    <p><strong>Why that works:</strong> Addition, subtraction, and multiplication preserve remainders. Division has an extra condition. You need to be able to undo multiplication by the denominator modulo <code>m</code>.</p>
  </section>

  ${modularGuide}

  <section class="math-card math-explanation" aria-labelledby="modular-practice">
    <h2 id="modular-practice" tabindex="-1">Worked example · Count pairs with a target sum</h2>
    <p>Given an array <code>A</code>, count the index pairs <code>(i, j)</code> such that <code>i &lt; j</code> and <code>A[i] + A[j] = S</code>. Print the count modulo <code>m</code>. Equal values at different indices are distinct choices. An element cannot pair with itself.</p>
    <div class="pair-sample">
      <div><h3>Sample input</h3><p>The first line gives <code>n S m</code>, followed by the array.</p><pre>10 11 6
1 2 3 4 5 6 7 8 9 10</pre></div>
      <div><h3>Expected output</h3><pre>5</pre><p>The value pairs are (1, 10), (2, 9), (3, 8), (4, 7), and (5, 6).</p></div>
    </div>
    <h3>Where a solution can go wrong</h3>
    <p>A loop that tests both <code>(i, j)</code> and <code>(j, i)</code> counts 10 matches. If it keeps only the remainder modulo 6, it stores 4. Dividing that stored <code>4</code> by <code>2</code> gives 2, while the correct answer is 5.</p>
    <p>Here you can avoid division entirely by counting only <code>i &lt; j</code>. The same modular division issue matters in formulas such as <code>n! / (r! × (n−r)!)</code>. <a href="https://cses.fi/problemset/task/1079/">Apply it in CSES Binomial Coefficients</a>.</p>
  </section>

  <section class="math-explanation modular-lab" aria-labelledby="modular-lab">
    <h2 id="modular-lab" tabindex="-1">Visualize modular division</h2>
    <p>In the pair problem, <code>x</code> is the count you want. The loop doubled it and saved only the remainder <code>b</code>. The map draws that forward calculation for every possible <code>x</code>. To undo it, start at <code>b</code> and follow the highlighted lines back to the top.</p>
    <ol class="map-walkthrough">
      <li><strong>Start with mod 7.</strong> The loop stores 3. Follow its one line back to 5.</li>
      <li><strong>Switch to mod 6.</strong> The loop stores 4. Both 2 and 5 lead there, so the remainder alone can’t tell you which count you had.</li>
      <li><strong>Select output 1.</strong> An input mapping to 1 is the inverse of the multiplier. Try this in both examples.</li>
    </ol>
    <div class="math-grid">
      <form class="math-card modular-controls">
        <h3>Choose an example</h3>
        <div class="math-actions modular-presets">
          <button type="button" data-preset="0">Pair count mod 7</button>
          <button type="button" data-preset="2">Pair count mod 6</button>
          <button type="button" data-preset="1">No solution</button>
        </div>
        <h3>Or enter your own equation</h3>
        <p>In <code>ax ≡ b (mod m)</code>, find all possible residues for <code>x</code>.</p>
        <div class="math-fields">
          <label>Multiplier a<input name="a" type="number" value="2" required></label>
          <label>Stored remainder b<input name="b" type="number" value="3" required></label>
          <label>Modulus m (2–32)<input name="m" type="number" value="7" required></label>
        </div>
        <button class="primary">Apply</button>
        <p role="alert" class="math-error"></p>
      </form>
      <section class="math-card modular-map">
        <div class="modular-map-title"><h3>Multiplication map</h3><code class="map-equation"></code></div>
        <p class="map-factor"></p>
        <span class="map-row-label">Input residue x</span>
        <div class="math-scroll residue-scroll" tabindex="0" aria-label="Multiplication map"></div>
        <span class="map-row-label">Output residue · Select a value to trace it back</span>
        <p class="map-note" role="status"></p>
        <p class="math-result" role="status"></p>
        <p class="map-interpretation"></p>
      </section>
    </div>
  </section>

  <section class="math-card math-explanation inverse-coding" aria-labelledby="modular-code"></section>
  ${modularGlossary}
`;
