import { problems, problemUrl } from "../content/problems.js";

export function renderPracticeContext(host, id) {
  const problem = Object.hasOwn(problems, id) ? problems[id] : null;
  host.hidden = !problem;
  if (!problem) {
    host.replaceChildren();
    return;
  }
  const [title, url, goal, approach] = problem;
  host.innerHTML = `<h2>${title}</h2><p>${goal}. Use this teaching graph to follow the algorithm, then adapt it to the judge’s input and output.</p>
    <details><summary>How to solve the contest problem</summary><p>${approach}</p></details>
    <a href="${problemUrl(url)}" target="_blank" rel="noopener">Read the original problem</a>`;
}
