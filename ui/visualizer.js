import { algorithmSummaries } from "../content/algorithm-summaries.js";
import { graphRoutes } from "./graph-navigation.js";
import { renderPracticeContext } from "./practice-context.js?v=2";
import { catalog, hasSource, trace } from "../algorithms/index.js";
import { incompatibility } from "../graph/input.js";
import { inputPanel } from "./input-panel.js";
import { stage } from "./stage.js";
import { player } from "./player.js";
import { inspect } from "./inspector.js";
import { editorialContent } from "./editorial-content.js?v=3";
import { challenge } from "./challenge.js";
export function visualizer() {
  const el = (id) => document.getElementById(id);
  let practiceId,
    graph,
    draw,
    frames = [],
    dirty = false,
    issue = "",
    challengePause;
  const algorithm = el("algorithm"),
    source = el("source"),
    target = el("target");
  const groups = {};
  for (const [id, [name, group]] of Object.entries(catalog)) {
    if (!groups[group]) {
      groups[group] = document.createElement("optgroup");
      groups[group].label = group;
      algorithm.append(groups[group]);
    }
    groups[group].append(new Option(name, id));
  }
  const get = () => ({
    graph,
    algo: algorithm.value,
    source: Number(source.value),
    target: target.value === "" ? null : Number(target.value),
  });
  const playback = player(el("playback"), (frame) => {
    draw?.(frame);
    inspect(frame, catalog[algorithm.value][2], graph.nodes);
  });
  function rebuild(auto = false) {
    const { algo, source, target } = get();
    el("algorithmSummary").textContent = algorithmSummaries[algo];
    issue = incompatibility(algo, graph);
    el("incompatible").hidden = !issue;
    el("incompatible").querySelector("span").textContent = issue;
    el("algorithmInputs").hidden = !hasSource(algo);
    frames = issue
      ? [
          {
            kind: "Input",
            message: issue,
            node: null,
            edge: null,
            work: [],
            order: [],
            values: {},
            groups: {},
          },
        ]
      : trace(algo, graph, source, target);
    playback.set(frames);
    playback.lock(dirty || !!issue);
    const list = el("transcript").querySelector("ol");
    list.replaceChildren(
      ...frames.map((f) => {
        const li = document.createElement("li");
        li.textContent = f.message;
        return li;
      }),
    );
    if (auto && !matchMedia("(prefers-reduced-motion: reduce)").matches)
      playback.play();
  }
  const panel = inputPanel(
    (g) => {
      graph = g;
      draw = stage(el("stage"), graph);
      const old = get();
      source.replaceChildren(...g.nodes.map((v) => new Option(v, v)));
      target.replaceChildren(
        new Option("All reachable", ""),
        ...g.nodes.map((v) => new Option(v, v)),
      );
      source.value = g.nodes.includes(old.source) ? old.source : g.base;
      target.value = g.nodes.includes(old.target) ? old.target : "";
      rebuild();
    },
    (value) => {
      dirty = value;
      algorithm.disabled = source.disabled = target.disabled = value;
      el("openCode").disabled = value;
      playback.lock(value || !!issue);
    },
  );
  for (const select of [source, target]) select.onchange = () => rebuild(true);
  function updatePractice() {
    const id = algorithm.value === practiceId ? practiceId : null;
    renderPracticeContext(el("practiceContext"), id);
  }
  algorithm.onchange = () => {
    updatePractice();
    rebuild(true);
  };
  el("loadCompatible").onclick = () => {
    panel.load(catalog[algorithm.value][3]);
    rebuild(true);
  };
  el("openCode").onclick = () => (location.hash = graphRoutes.graphPlayground);
  el("editorial").onclick = () => {
    playback.pause();
    const id = algorithm.value;
    el("articleTitle").textContent = catalog[id][0];
    el("articleBody").innerHTML = editorialContent(id);
    el("loadEditorialExample").onclick = () => {
      el("article").close();
      openExample(id);
    };
    el("viewStep").textContent = issue
      ? "Load compatible example"
      : "View a decision in my run";
    el("viewStep").onclick = () => {
      el("article").close();
      if (issue) panel.load(catalog[id][3]);
      playback.seek(
        Math.max(
          1,
          frames.findIndex((f) =>
            ["Skip", "Relax", "Accept", "Inspect", "Pivot"].includes(f.kind),
          ),
        ),
      );
    };
    const exercise = el("challenge");
    if (exercise)
      exercise.onclick = () => {
        exercise.hidden = true;
        challengePause = challenge(el("challengeBody"));
      };
    el("article").showModal();
  };
  el("article").onclose = () => challengePause?.();
  panel.load("branching");
  function openExample(id) {
    if (!Object.hasOwn(catalog, id)) return;
    algorithm.value = id;
    panel.load(catalog[id][3]);
    source.value = graph.base;
    target.value = id === "bfs" ? graph.nodes.at(-1) : "";
    rebuild();
  }
  function showExample(id, practice, restore) {
    practiceId = practice ? id : null;
    if (id && !restore) openExample(id);
    updatePractice();
  }
  return { get, showExample, pause: playback.pause };
}
