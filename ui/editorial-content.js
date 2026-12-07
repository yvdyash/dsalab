import { problems, problemUrl } from "../content/problems.js";
import { details } from "../content/editorial-details.js?v=2";
import { presets } from "../graph/presets.js";
import { catalog } from "../algorithms/index.js";
import { notes } from "./editorials.js";

export function editorialContent(id) {
  const [question, steps, why, cost] = notes[id];
  const [recognize, invariant, example, pitfalls] = details[id];
  const fixture = presets[catalog[id][3]];
  const problem = problems[id];
  return `<h3>${question}</h3><p>${recognize}</p>
    <h3>Algorithm and invariant</h3><p>${steps}</p><p>${invariant}</p>
    <h3>Why it works</h3><p>${why}</p>
    <h3>Complexity</h3><p>${cost}</p>
    <h3>Worked example</h3><p>${example}</p>
    <details><summary>Show example input</summary><pre>${fixture.text}</pre></details>
    <button id="loadEditorialExample">Load worked example</button>
    <button id="viewStep">View this step</button>
    <h3>Contest pitfalls</h3><p>${pitfalls}</p>
    ${problem ? `<section class="editorial-practice"><h3>Apply it to a judge problem</h3><p>${problem[3]}</p><a href="${problemUrl(problem[1])}" target="_blank" rel="noopener">${problem[0]}</a></section>` : ""}
    ${id === "dijkstra" ? '<button id="challenge">Break the claim</button><section id="challengeBody"></section>' : ""}`;
}
