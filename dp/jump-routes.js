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

function describeFrogRoute(path, heights) {
  const hops = path
    .slice(1)
    .map((end, index) => Math.abs(heights[end] - heights[path[index]]));
  return { hops, cost: hops.reduce((sum, value) => sum + value, 0) };
}

export function mountRoutes(host, kind) {
  const frog = kind === "frog";
  host.innerHTML = `
    <h2>${frog ? "Watch routes across the pond" : "Watch routes to the top"}</h2>
    <p>${
      frog
        ? "The frog can hop to the next stone or skip one stone. A hop costs the absolute difference in height, whether the frog goes up or down. Compare complete routes by adding the cost of every hop."
        : "Every route starts on the ground and ends on the top stair. Take one stair at a time or jump over the next stair in a two-step move. The highlighted steps show where the climber lands. Try <strong>1 + 2</strong> and <strong>2 + 1</strong> on three stairs to see how changing the order makes a different route."
    }</p>
    <p data-route-summary></p>
    <div data-route-scene></div>
    <div class="dp-route-buttons">
      <button type="button" class="primary" data-play-routes>Play routes</button>
      ${frog ? '<button type="button" data-cheapest>Replay cheapest route</button>' : ""}
      <button type="button" data-stop-routes disabled>Stop</button>
    </div>
    <div class="dp-route-buttons" data-individual-routes></div>`;

  const scene = mountJumpScene(host.querySelector("[data-route-scene]"), kind);
  const summary = host.querySelector("[data-route-summary]");
  const playButton = host.querySelector("[data-play-routes]");
  const stopButton = host.querySelector("[data-stop-routes]");
  const examples = host.querySelector("[data-individual-routes]");
  const cheapest = host.querySelector("[data-cheapest]");
  let input, target, samples, best, next;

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

    const { moves, path, hops, cost } = samples[index];
    const steps = path.slice(1).join(" → ");
    const routeLabel = frog
      ? `Stones ${path.map((stone) => stone + 1).join(" → ")}. Hop costs ${hops.join(" + ")}. Total cost ${cost}.${cost === best.cost ? " Cheapest route." : ""}`
      : moves.length
        ? `Jumps of ${moves.join(" + ")}. Landings: ${steps}.`
        : "The empty route stays on the ground.";
    const description = `Route ${index + 1} of ${samples.length}. ${routeLabel}`;
    scene.show({
      input,
      target,
      state: 0,
      path,
      choices: [],
      decisions: new Map(),
      description,
    });
    const prefix = `Route ${index + 1} of ${samples.length}.`;
    scene.play(path, description, {
      landing(hop) {
        if (hop === path.length - 2) return description;
        if (frog) {
          const costSoFar = hops
            .slice(0, hop + 1)
            .reduce((sum, value) => sum + value, 0);
          return `${prefix} Land on stone ${path[hop + 1] + 1}. Hop cost ${hops[hop]}. Running cost ${costSoFar}.`;
        }
        return `${prefix} Take ${moves[hop]} ${moves[hop] === 1 ? "step" : "steps"} and land on stair ${path[hop + 1]}.`;
      },
      finish() {
        if (sequence && index + 1 < samples.length) {
          next = setTimeout(() => play(index + 1, true), 900);
        } else {
          stopButton.disabled = true;
          playButton.disabled = false;
        }
      },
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
    update(value) {
      if (input === value) return;
      stop();
      input = value;
      target = frog ? input.length - 1 : input;
      const routes = enumerateRoutes(target).map((moves) => {
        const path = stopsOnRoute(moves);
        return { moves, path, ...(frog ? describeFrogRoute(path, input) : {}) };
      });
      samples = routes.slice(0, previewLimit);
      const limit =
        samples.length < routes.length
          ? ` The animation shows ${samples.length} routes.`
          : "";
      if (frog) {
        best = routes.reduce((best, route) =>
          route.cost < best.cost ? route : best,
        );
        if (!samples.includes(best)) samples[previewLimit - 1] = best;
        summary.textContent = `${routes.length} ${routes.length === 1 ? "route" : "routes"} across the pond. Minimum total cost is ${best.cost}.${limit}`;
        cheapest.onclick = () => {
          stop();
          stopButton.disabled = false;
          play(samples.indexOf(best), false);
        };
      } else {
        const title = routes.length === 1 ? "1 way" : routes.length + " ways";
        summary.textContent = `${title} to reach stair ${target}.${limit ? ` The animation shows the first ${samples.length} routes.` : ""}`;
      }
      examples.replaceChildren(
        ...samples.flatMap(({ moves, path, cost }, index) => {
          if (!moves.length) return [];
          const button = document.createElement("button");
          button.type = "button";
          button.textContent = frog
            ? `${path.map((stone) => stone + 1).join(" → ")} · Cost ${cost}`
            : "Climb " + moves.join(" + ");
          button.onclick = () => {
            stop();
            stopButton.disabled = false;
            play(index, false);
          };
          return [button];
        }),
      );
      scene.show({
        input,
        target,
        state: 0,
        path: [],
        choices: [],
        decisions: new Map(),
        description:
          !frog && target === 0 ? "The empty route stays on the ground." : "",
      });
    },
  };
}
