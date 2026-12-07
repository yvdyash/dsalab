import { presets, presetNames } from "../graph/presets.js";
import { parseGraph } from "../graph/input.js";
export function inputPanel(onApply, onDirty) {
  const get = (id) => document.getElementById(id);
  const text = get("edgeInput"),
    preset = get("preset"),
    status = get("inputStatus");
  let applied, chosen;
  for (const [id, name] of Object.entries(presetNames))
    preset.add(new Option(name, id));
  preset.add(new Option("Custom graph", "custom"));
  preset.lastChild.disabled = true;
  function lines() {
    get("lineNumbers").textContent = text.value
      .split("\n")
      .map((_, i) => i + 1)
      .join("\n");
  }
  function restore() {
    text.value = applied.text;
    get("direction").value = applied.directed;
    get("weights").value = applied.weighted;
    get("base").value = applied.base;
    preset.value = chosen;
    get("discard").hidden = true;
    get("apply").disabled = true;
    status.textContent = "";
    lines();
    onDirty(false);
  }
  function load(id) {
    chosen = id;
    applied = parseGraph(presets[id].text, presets[id]);
    restore();
    onApply(applied);
  }
  function dirty() {
    lines();
    onDirty(true);
    get("apply").disabled = false;
    get("discard").hidden = false;
    status.textContent = "Showing last applied graph";
  }
  text.oninput = dirty;
  text.onscroll = () => (get("lineNumbers").scrollTop = text.scrollTop);
  for (const key of ["direction", "weights", "base"]) get(key).onchange = dirty;
  get("apply").onclick = () => {
    try {
      const graph = parseGraph(text.value, {
        base: Number(get("base").value),
        directed: get("direction").value === "true",
        weighted: get("weights").value === "true",
      });
      applied = graph;
      chosen = "custom";
      restore();
      onApply(applied);
    } catch (error) {
      status.textContent = error.message + " Showing last applied graph.";
    }
  };
  get("discard").onclick = restore;
  preset.onchange = () => load(preset.value);
  get("collapseInput").onclick = (e) => {
    const body = get("inputBody");
    body.hidden = !body.hidden;
    e.currentTarget.setAttribute("aria-expanded", String(!body.hidden));
    e.currentTarget.setAttribute(
      "aria-label",
      body.hidden ? "Expand input" : "Collapse input",
    );
    e.currentTarget.style.transform = body.hidden ? "rotate(180deg)" : "";
  };
  return { load };
}
