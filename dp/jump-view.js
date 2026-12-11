function optimalPath(decisions, target) {
  const path = [target];
  while (path.at(-1) > 0) path.push(decisions.get(path.at(-1)).previous);
  return path.reverse();
}

function stairRoutes(target) {
  if (target === 0) return [[]];
  return [1, 2]
    .filter((jump) => jump <= target)
    .flatMap((jump) =>
      stairRoutes(target - jump).map((route) => [...route, jump]),
    );
}

export function renderJumpTrack(host, kind, input, target, event, decisions) {
  const frog = kind === "frog";
  const name = (index) => index + Number(frog);
  const decision = event.choices
    ? event
    : event.kind === "done"
      ? decisions.get(target)
      : null;
  const path =
    frog && event.kind === "done" ? optimalPath(decisions, target) : [];
  const station = frog ? "Stone" : "Stair";
  const cells = Array.from({ length: target + 1 }, (_, index) => {
    const classes = [
      index === event.state ? "current" : "",
      decision?.choices.some(({ from }) => from === index) ? "predecessor" : "",
      path.includes(index) ? "on-path" : "",
    ].join(" ");
    const value = decisions.get(index)?.value;
    return `<li class="${classes}"><strong>${!frog && index === 0 ? "Ground" : station + " " + name(index)}</strong>
      ${frog ? `<span>Height ${input[index]}</span>` : ""}
      <span>${value === undefined ? "Pending" : frog ? "Cost " + value : value + (value === 1 ? " route" : " routes")}</span></li>`;
  }).join("");
  const choices = decision?.choices ?? [];
  const candidates = choices
    .map(({ from, prior, jumpCost, total }) => {
      const jump = decision.state - from;
      const detail = frog
        ? `${prior} + ${jumpCost} = ${total}`
        : total + (total === 1 ? " route" : " routes");
      const outcome = frog && decision.previous === from ? " · Chosen" : "";
      return `<li>${station} ${name(from)} → ${name(decision.state)} (${jump} step${jump === 1 ? "" : "s"}) <strong>${detail}${outcome}</strong></li>`;
    })
    .join("");
  const result = path.length
    ? `<p><strong>Cheapest route</strong> <span>${path.map(name).join(" → ")}</span></p>`
    : !frog && event.kind === "done" && target <= 5
      ? `<p><strong>All routes</strong> <span>${stairRoutes(target)
          .map((route) => route.join(" + ") || "Empty route")
          .join(" · ")}</span></p>`
      : "";
  host.innerHTML = `<ol class="dp-jump-track" aria-label="${frog ? "Stones and costs" : "Stairs and route counts"}">${cells}</ol>
    ${choices.length ? `<h3>${frog ? "Compare the final jumps" : "Group by the final jump"}</h3><ul>${candidates}</ul>` : ""}
    ${result}`;
}
