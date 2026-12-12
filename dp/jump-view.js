import { mountJumpScene } from "./jump-scene.js";

function optimalPath(decisions, target) {
  const path = [target];
  while (path.at(-1) > 0) path.push(decisions.get(path.at(-1)).previous);
  return path.reverse();
}

export function mountJumpTrack(host, kind, pausePlayback) {
  const frog = kind === "frog";
  const name = (index) => index + Number(frog);
  const station = frog ? "Stone" : "Stair";
  host.innerHTML = frog
    ? `<p class="dp-jump-intro">Taller stones sit higher in the scene. Try either highlighted jump to see where it lands, then replay the cheapest route once the DP finishes.</p>
       <div data-jump-scene></div><div data-jump-details></div>`
    : "<div data-jump-details></div>";
  const details = host.querySelector("[data-jump-details]");
  const scene = frog
    ? mountJumpScene(host.querySelector("[data-jump-scene]"), kind)
    : null;
  let previousEvent;

  return {
    stop: () => scene?.stop(),
    paint(input, target, event, decisions) {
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
      scene?.show({
        input,
        target,
        state: event.state,
        path,
        choices,
        decisions,
      });

      function animateChoice(choice) {
        scene.play(
          [choice.from, decision.state],
          `Hop from stone ${name(choice.from)} to stone ${name(decision.state)}.`,
        );
      }

      const candidates = choices
        .map(({ from, prior, jumpCost, total }, index) => {
          const jump = decision.state - from;
          const detail = frog
            ? `${prior} + ${jumpCost} = ${total}`
            : total + (total === 1 ? " route" : " routes");
          const outcome = frog && decision.previous === from ? " · Chosen" : "";
          const label = `${station} ${name(from)} → ${name(decision.state)} (${jump} step${jump === 1 ? "" : "s"}) <strong>${detail}${outcome}</strong>`;
          return frog
            ? `<li><button type="button" data-choice="${index}" aria-label="Animate jump from stone ${name(from)} to ${name(decision.state)}">${label}</button></li>`
            : `<li>${label}</li>`;
        })
        .join("");
      details.innerHTML = `
        ${choices.length ? `<h3>${frog ? "Compare the final jumps" : "Group by the final jump"}</h3><ul>${candidates}</ul>` : ""}
        ${path.length ? `<p><strong>Cheapest route</strong> <span>${path.map(name).join(" → ")}</span></p><button type="button" data-replay-path>Replay cheapest route</button>` : ""}`;
      host.hidden = !frog && !choices.length;

      for (const button of details.querySelectorAll("[data-choice]")) {
        button.onclick = () => {
          pausePlayback();
          animateChoice(choices[button.dataset.choice]);
        };
      }
      const replay = details.querySelector("[data-replay-path]");
      if (replay) {
        replay.onclick = () => {
          pausePlayback();
          scene.play(path, "Cheapest route. " + path.map(name).join(" → "));
        };
      }
      if (scene && !complete && choices.length) {
        animateChoice(choices.find(({ from }) => from === decision.previous));
      }
    },
  };
}
