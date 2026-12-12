function optimalPath(decisions, target) {
  const path = [target];
  while (path.at(-1) > 0) path.push(decisions.get(path.at(-1)).previous);
  return path.reverse();
}

export function mountJumpTrack(host, kind) {
  const frog = kind === "frog";
  const name = (index) => index + Number(frog);
  const station = frog ? "Stone" : "Stair";
  let previousEvent;

  return (target, event, decisions) => {
    if (event === previousEvent) return;
    previousEvent = event;
    const complete = event.kind === "done";
    const decision = event.choices
      ? event
      : complete
        ? decisions.get(target)
        : null;
    const path = frog && complete ? optimalPath(decisions, target) : [];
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
    host.innerHTML = `
      ${choices.length ? `<h3>${frog ? "Compare the final jumps" : "Group by the final jump"}</h3><ul>${candidates}</ul>` : ""}
      ${path.length ? `<p><strong>Cheapest route</strong> <span>${path.map(name).join(" → ")}</span></p>` : ""}`;
    host.hidden = !choices.length;
  };
}

export function jumpTableExplanation(kind, event) {
  const frog = kind === "frog";
  if (event.kind === "ready") {
    return frog
      ? "Start on stone 1, then fill the minimum cost to reach each later stone."
      : "Start at ground level, then fill the number of ways to reach each stair.";
  }
  if (event.kind !== "write") return event.text;

  const { state, choices, value } = event;
  if (!choices.length) {
    return frog
      ? "Stone 1 costs 0 because the frog starts there."
      : "There is 1 way to reach the ground. Make no jumps.";
  }
  if (frog) {
    const costs = choices.map(
      ({ from, prior, jumpCost, total }) =>
        `from stone ${from + 1}, pay ${prior} + ${jumpCost} = ${total}`,
    );
    return `To reach stone ${state + 1}, ${costs.join(" or ")}. Keep the minimum, ${value}, via stone ${event.previous + 1}.`;
  }
  const counts = choices.map(
    ({ from, total }) =>
      `${total} ${total === 1 ? "way" : "ways"} from ${from === 0 ? "the ground" : "stair " + from}`,
  );
  return `To reach stair ${state}, extend ${counts.join(" and ")}. That gives ${value} ${value === 1 ? "way" : "ways"} in total.`;
}
