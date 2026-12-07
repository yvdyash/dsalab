import { mountInverseView } from "./inverse-view.js?v=6";
import { modularLayout } from "./modular-layout.js?v=3";
import { solveCongruence } from "./modular.js?v=2";
import { renderResidueMap } from "./residue-map.js";

export function modularView(host) {
  host.innerHTML = modularLayout;
  for (const link of host.querySelectorAll("[data-jump]")) {
    link.onclick = () => {
      const target = document.getElementById(link.dataset.jump);
      target.focus({ preventScroll: true });
      target.scrollIntoView({ block: "start" });
    };
  }
  const updateFermat = mountInverseView(host.querySelector(".inverse-coding"));
  const form = host.querySelector("form");
  const field = (name) => form.elements.namedItem(name);
  const back = host.querySelector(".euclid-back"),
    next = host.querySelector(".euclid-next"),
    all = host.querySelector(".euclid-all");
  let data,
    values,
    division = 0;
  function displayDivision() {
    const rows = data.steps
      .slice(0, division)
      .map(
        ({ dividend, divisor, quotient, remainder, coefficient }) =>
          `<tr><td>${dividend}</td><td>${divisor}</td><td>${quotient}</td><td>${remainder}</td><td>${coefficient}</td></tr>`,
      )
      .join("");
    host.querySelector(".euclid-table").innerHTML = division
      ? `<table><thead><tr><th>Dividend</th><th>Divisor</th><th>Quotient</th><th>Remainder</th><th>Coefficient of a</th></tr></thead><tbody>${rows}</tbody></table>`
      : "<p>Advance one division at a time, or show the full derivation.</p>";
    const [a, , m] = values,
      [u, v] = data.coefficients;
    host.querySelector(".bezout").textContent =
      division === data.steps.length
        ? `Bézout’s identity: ${a} × (${u}) + ${m} × (${v}) = ${data.gcd}.`
        : "";
    back.disabled = division === 0;
    next.disabled = all.disabled = division === data.steps.length;
  }
  function showMap(selected, refocus = false) {
    const map = host.querySelector(".residue-scroll");
    renderResidueMap(map, data.mapping, selected, (i) => showMap(i, true));
    if (refocus) map.querySelector('[aria-pressed="true"]').focus();
    const inputs = data.mapping.flatMap((r, i) => (r === selected ? [i] : []));
    const interpretation =
      selected === 1
        ? inputs.length
          ? `${inputs[0]} is the inverse because multiplying by it gives remainder 1.`
          : "Nothing maps to 1, so the multiplier has no inverse."
        : inputs.length > 1
          ? "The highlighted lines meet at the same output. The remainder alone can’t distinguish their inputs."
          : inputs.length === 1
            ? "There’s exactly one input for this output."
            : "The requested output is unreachable by multiplication.";
    host.querySelector(".map-interpretation").textContent = interpretation;
    host.querySelector(".map-note").textContent = inputs.length
      ? `Output ${selected} comes from ${inputs.length === 1 ? "input" : "inputs"} ${inputs.join(", ")}.`
      : `No input maps to output ${selected}.`;
  }
  function apply() {
    try {
      const entered = ["a", "b", "m"].map((name) => field(name).valueAsNumber);
      data = solveCongruence(...entered);
      values = entered;
      division = 0;
      for (const button of form.querySelectorAll("[data-preset]")) {
        const chosen = presets[button.dataset.preset].every(
          (value, i) => value === entered[i],
        );
        button.setAttribute("aria-pressed", String(chosen));
      }
      host.querySelector(".math-error").textContent = "";
      const [, , m] = entered;
      host.querySelector(".map-equation").textContent =
        `${data.multiplier}x ≡ ${data.rhs} (mod ${m})`;
      host.querySelector(".map-factor").textContent =
        `Multiply by ${data.multiplier}, then take the remainder modulo ${m}.`;
      showMap(data.rhs);
      updateFermat(entered[0], m);
      displayDivision();
      const inverse =
        data.inverse === null
          ? "No multiplicative inverse."
          : `Inverse: ${data.inverse}.`;
      const answer = data.solutions.length
        ? `Solutions: ${data.solutions.join(", ")}.`
        : "No solution because the gcd does not divide b.";
      host.querySelector(".math-result").textContent =
        `gcd = ${data.gcd}. ${inverse} ${answer}`;
    } catch (error) {
      host.querySelector(".math-error").textContent = error.message;
    }
  }
  form.onsubmit = (event) => {
    event.preventDefault();
    apply();
  };
  const presets = [
    [2, 3, 7],
    [2, 1, 6],
    [2, 4, 6],
  ];
  form.querySelectorAll("[data-preset]").forEach(
    (button) =>
      (button.onclick = () => {
        ["a", "b", "m"].forEach(
          (name, i) => (field(name).value = presets[button.dataset.preset][i]),
        );
        apply();
      }),
  );
  back.onclick = () => {
    division--;
    displayDivision();
  };
  next.onclick = () => {
    division++;
    displayDivision();
  };
  all.onclick = () => {
    division = data.steps.length;
    displayDivision();
  };
  apply();
}
