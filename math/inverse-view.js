import { mathExamples } from "../playground/math-examples.js?v=2";
import { inverseSnippets } from "./inverse-snippets.js";
import { fermatSteps } from "./inverse-steps.js";

export function mountInverseView(host) {
  host.innerHTML = `
    <h2 id="modular-code" tabindex="-1">How to calculate the inverse in code</h2>
    <p>If the map shows that the denominator has an inverse, your program can divide by multiplying the numerator by that inverse and taking the remainder. The two methods below find the same value when both apply.</p>
    <p class="inverse-current" aria-live="polite"></p>
    <div class="inverse-methods">
      <section class="inverse-method">
        <h3>Extended Euclidean algorithm</h3>
        <p class="inverse-recommendation"><strong>Any modulus.</strong> Use Extended Euclid when the modulus may be composite. An inverse exists when the gcd is 1.</p>
        <p class="inverse-complexity">O(log m) divisions · O(1) extra space</p>
        <p>Euclid replaces a pair of remainders with the smaller remainder and the next remainder. Extended Euclid also tracks how much of the original multiplier is in each remainder. The last nonzero one is the gcd.</p>
        <p>For <code>2</code> modulo <code>7</code>, the first division gives <code>7 = 3 × 2 + 1</code>. Rearrange it as <code>1 = 7 − 3 × 2</code>. The coefficient of 2 is −3, which reduces to 4 modulo 7. That’s the inverse. If the gcd is greater than 1, this method can’t produce a coefficient that gives remainder 1.</p>
        <div class="math-actions"><button type="button" class="euclid-back">Previous division</button><button type="button" class="euclid-next">Next division</button><button type="button" class="euclid-all">Show all</button></div>
        <div class="math-scroll euclid-table" tabindex="0" aria-label="Euclidean division steps"></div>
        <p class="bezout" aria-live="polite"></p>
        <p><a href="https://onlinejudge.u-aizu.ac.jp/courses/library/6/NTL/1/NTL_1_E">Practice Extended Euclid on Aizu Online Judge</a></p>
      </section>
      <section class="inverse-method">
        <h3>Fermat’s little theorem</h3>
        <p class="inverse-recommendation"><strong>Known prime, such as 10<sup>9</sup> + 7.</strong> Use Fermat with binary exponentiation when the denominator is nonzero modulo the prime.</p>
        <p class="inverse-complexity">O(log p) multiplications · O(1) extra space</p>
        <p>For prime <code>p</code> and nonzero <code>a mod p</code>, Fermat gives <code>a<sup>p−1</sup> ≡ 1 (mod p)</code>. That’s <code>a</code> times <code>a<sup>p−2</sup></code>, so the latter is the inverse.</p>
        <p>Start with result 1. If the remaining exponent is odd, multiply the result by the current base. Square the base and halve the exponent each round. Reduce after every multiplication.</p>
        <div class="math-actions"><button type="button" class="fermat-back">Previous power step</button><button type="button" class="fermat-next">Next power step</button></div>
        <div class="math-scroll fermat-table" tabindex="0" aria-label="Binary exponentiation steps"></div>
        <p class="fermat-caption" aria-live="polite"></p>
      </section>
    </div>
    <section class="inverse-code">
      <h3>Code by language</h3>
      <div class="inverse-code-controls">
        <div class="inverse-method-choice" role="group" aria-label="Inverse method">
          <button type="button" data-inverse-method="euclid" aria-pressed="true">Extended Euclid</button>
          <button type="button" data-inverse-method="fermat" aria-pressed="false">Fermat</button>
        </div>
        <label>Language<select class="inverse-language"><option value="cpp">C++17</option><option value="python">Python 3</option><option value="java">Java 17</option></select></label>
      </div>
      <p class="inverse-method-note" aria-live="polite"></p>
      <p class="inverse-language-note"></p>
      <pre tabindex="0" aria-label="Modular inverse code example"><code class="inverse-snippet"></code></pre>
      <details><summary>Using these snippets in a contest</summary>
        <p>For a known prime, use Fermat directly after checking that the denominator isn’t zero modulo the prime. You can skip the primality check included in the Playground demo for arbitrary inputs. With a composite modulus, check the result of Extended Euclid before multiplying. Use 64-bit products in C++ and Java for <code>10<sup>9</sup> + 7</code>.</p>
        <p>For a tiny test case, try all residues until <code>a × x mod m</code> is 1. This brute-force check takes O(m) time. You can inspect the same candidates by selecting output 1 in the map.</p>
      </details>
    </section>
    <section class="inverse-playground">
      <h3>Try both methods in the Playground</h3>
      <p>Choose a case to load editable code and input. Run it in C++, Java, or Python.</p>
      <div class="inverse-example-links">
        ${Object.entries(mathExamples)
          .map(
            ([id, { label, description }]) =>
              `<a href="#playground/${id}"><strong>${label}</strong><span>${description}</span></a>`,
          )
          .join("")}
      </div>
    </section>`;
  const language = host.querySelector(".inverse-language");
  const methodButtons = host.querySelectorAll("[data-inverse-method]");
  const methodNotes = {
    euclid:
      "Extended Euclid works with any modulus. The example computes the inverse of 5 modulo 12, then uses it to divide 7 by 5.",
    fermat:
      "Fermat works with a known prime modulus. The example computes the inverse of 2 modulo 1,000,000,007, then uses it to divide 1 by 2.",
  };
  let method = "euclid";
  function showSnippet() {
    const entry = inverseSnippets[language.value];
    host.querySelector(".inverse-snippet").textContent = entry[method];
    host.querySelector(".inverse-language-note").textContent = entry.note;
    host.querySelector(".inverse-method-note").textContent =
      methodNotes[method];
    for (const button of methodButtons) {
      button.setAttribute(
        "aria-pressed",
        String(button.dataset.inverseMethod === method),
      );
    }
  }
  for (const button of methodButtons) {
    button.onclick = () => {
      method = button.dataset.inverseMethod;
      showSnippet();
    };
  }
  language.onchange = showSnippet;
  showSnippet();
  const caption = host.querySelector(".fermat-caption");
  const back = host.querySelector(".fermat-back"),
    next = host.querySelector(".fermat-next");
  const table = host.querySelector(".fermat-table");
  let trace,
    step = 0;
  function render() {
    back.disabled = step === 0;
    next.disabled = step === (trace.steps?.length ?? 0);
    if (trace.reason) {
      caption.textContent = trace.reason;
      table.replaceChildren();
      return;
    }
    caption.textContent =
      step === trace.steps.length
        ? `Inverse: ${trace.inverse}.`
        : `Step ${step} of ${trace.steps.length}. Start with result 1.`;
    const rows = trace.steps
      .slice(0, step)
      .map(
        (row) =>
          `<tr><td>${row.exponent}</td><td>${row.base}</td><td>${row.multiply ? "Multiply" : "Skip"}</td><td>${row.result}</td></tr>`,
      )
      .join("");
    table.innerHTML = `<table><caption>Binary exponentiation steps</caption><thead><tr><th scope="col">Exponent</th><th scope="col">Base</th><th scope="col">Action</th><th scope="col">Result</th></tr></thead><tbody>${rows}</tbody></table>`;
  }
  back.onclick = () => {
    step--;
    render();
  };
  next.onclick = () => {
    step++;
    render();
  };
  return (a, m) => {
    host.querySelector(".inverse-current").textContent =
      `Both walkthroughs use your current visualizer input: find the inverse of ${a} modulo ${m}.`;
    trace = fermatSteps(a, m);
    step = 0;
    render();
  };
}
