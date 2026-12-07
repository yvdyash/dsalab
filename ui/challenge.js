import { presets } from "../graph/presets.js";
import { parseGraph } from "../graph/input.js";
import { trace } from "../algorithms/index.js";
import { stage } from "./stage.js";
import { player } from "./player.js";
export function challenge(host) {
  const fixture = presets.dijkstra;
  const rows = fixture.text.replace("1 2 8", "1 2 3").split("\n");
  host.innerHTML =
    '<h3>Break the claim</h3><p>“Dijkstra can stop when it first discovers vertex 2.” Change one weight to make this rule return the wrong cost. Predict the cheaper route before checking.</p><div class="challenge-controls"><label>Edge<select></select></label><label>New weight<input type="number" min="0" max="1000000"></label><button>Check prediction</button></div><p role="status"></p><div class="canvas"></div><div class="challenge-player"></div><p class="explanation"></p>';
  const select = host.querySelector("select"),
    weight = host.querySelector("input"),
    result = host.querySelector("[role=status]");
  rows
    .slice(1)
    .forEach((row, i) =>
      select.add(new Option(row.split(" ").slice(0, 2).join(" → "), i + 1)),
    );
  select.onchange = () => (weight.value = rows[select.value].split(" ")[2]);
  select.onchange();
  let draw;
  const playback = player(host.querySelector(".challenge-player"), (frame) => {
    draw(frame);
    host.querySelector(".explanation").textContent = frame.message;
  });
  function update(test) {
    const edges = [...rows],
      w = weight.valueAsNumber;
    if (!Number.isInteger(w) || w < 0 || w > 1000000) {
      result.textContent = "Use an integer weight between 0 and 1,000,000.";
      return;
    }
    edges[select.value] = edges[select.value]
      .split(" ")
      .slice(0, 2)
      .concat(w)
      .join(" ");
    const graph = parseGraph(edges.join("\n"), fixture);
    const frames = trace("dijkstra", graph, 1, 2);
    const first = graph.edges[0].w,
      best = frames.at(-1).values[2];
    result.textContent = test
      ? `Stop on discovery: ${first}. Correct minimum cost: ${best}. ${first !== best ? "Counterexample found." : "Both answers agree. Try another edit."}`
      : "";
    draw = stage(host.querySelector(".canvas"), graph);
    playback.set(frames);
  }
  host.querySelector("button").onclick = () => update(true);
  update(false);
  return playback.pause;
}
