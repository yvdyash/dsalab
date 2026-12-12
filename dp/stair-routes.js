import { mountJumpScene } from "./jump-scene.js";

const previewLimit = 8;

function enumerateRoutes(target) {
  if (target === 0) return [[]];
  return [1, 2]
    .filter((jump) => jump <= target)
    .flatMap((jump) =>
      enumerateRoutes(target - jump).map((route) => [...route, jump]),
    );
}

function stopsOnRoute(jumps) {
  const route = [0];
  for (const jump of jumps) route.push(route.at(-1) + jump);
  return route;
}

export function mountStairRoutes(host) {
  host.innerHTML = `
    <h2>Watch routes to the top</h2>
    <p>Every route starts on the ground and ends on the top stair. Take one stair at a time or jump over the next stair in a two-step move. The highlighted steps show where the climber lands. Try <strong>1 + 2</strong> and <strong>2 + 1</strong> on three stairs to see how changing the order makes a different route.</p>
    <p data-route-summary></p>
    <div data-route-scene></div>
    <div class="dp-route-buttons">
      <button type="button" class="primary" data-play-routes>Play routes</button>
      <button type="button" data-stop-routes disabled>Stop</button>
    </div>
    <div class="dp-route-buttons" data-individual-routes></div>`;

  const scene = mountJumpScene(
    host.querySelector("[data-route-scene]"),
    "stairs",
  );
  const summary = host.querySelector("[data-route-summary]");
  const playButton = host.querySelector("[data-play-routes]");
  const stopButton = host.querySelector("[data-stop-routes]");
  const examples = host.querySelector("[data-individual-routes]");
  let target, samples, next;

  function stop() {
    clearTimeout(next);
    scene.stop();
    playButton.disabled = false;
    stopButton.disabled = true;
  }

  function play(index, sequence) {
    if (index >= samples.length) {
      stopButton.disabled = true;
      playButton.disabled = false;
      return;
    }

    const moves = samples[index];
    const path = stopsOnRoute(moves);
    const routeLabel = moves.length
      ? `Jumps of ${moves.join(" + ")}. Landings: ${path.slice(1).join(" → ")}.`
      : "The empty route stays on the ground.";
    const description = `Route ${index + 1} of ${samples.length}. ${routeLabel}`;
    scene.show({
      input: target,
      target,
      state: 0,
      path,
      choices: [],
      decisions: new Map(),
      description,
    });
    scene.play(path, description, () => {
      if (sequence && index + 1 < samples.length) {
        next = setTimeout(() => play(index + 1, true), 550);
      } else {
        stopButton.disabled = true;
        playButton.disabled = false;
      }
    });
  }

  playButton.onclick = () => {
    stop();
    playButton.disabled = true;
    stopButton.disabled = false;
    play(0, true);
  };
  stopButton.onclick = stop;

  return {
    stop,
    update(steps) {
      if (target === steps) return;
      stop();
      target = steps;
      const routes = enumerateRoutes(target);
      samples = routes.slice(0, previewLimit);
      const title = routes.length === 1 ? "1 way" : routes.length + " ways";
      summary.textContent = `${title} to reach stair ${target}.${samples.length < routes.length ? ` The animation shows the first ${samples.length} routes.` : ""}`;
      examples.replaceChildren(
        ...samples.flatMap((moves, index) => {
          if (!moves.length) return [];
          const button = document.createElement("button");
          button.type = "button";
          button.textContent = "Climb " + moves.join(" + ");
          button.onclick = () => {
            stop();
            stopButton.disabled = false;
            play(index, false);
          };
          return [button];
        }),
      );
      scene.show({
        input: target,
        target,
        state: 0,
        path: [],
        choices: [],
        decisions: new Map(),
        description: target === 0 ? "The empty route stays on the ground." : "",
      });
    },
  };
}
