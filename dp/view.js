import { mountCodeDialog } from "./code-dialog.js";
import { player } from "../ui/player.js?v=2";
import { approaches } from "./lessons.js";
import { dpTrace, traceState } from "./trace.js";
import { parseHeights } from "./jump-lessons.js";
import { jumpTableExplanation, mountJumpTrack } from "./jump-view.js?v=4";
import { mountRoutes } from "./jump-routes.js";
import { callTree } from "./call-tree.js";

export function mountLesson(host, id, lesson) {
  const heights = lesson.jump === "frog";
  host.innerHTML = `
    <header class="dp-header"><h1>${lesson.title}</h1><p>${lesson.prompt}</p></header>
    <section class="dp-workspace" aria-label="${lesson.title} visualizer">
      <div class="dp-toolbar">
        <form>
          ${
            heights
              ? `<label>Stone heights <input type="text" inputmode="text" value="${lesson.initial.join(" ")}" aria-describedby="dp-height-help" required></label>`
              : `<label>${lesson.jump ? "Number of stairs" : "Input n"} <input type="number" min="0" max="${lesson.max}" step="1" value="${lesson.initial}" required></label>`
          }
          ${heights ? '<small id="dp-height-help">2–12 heights, separated by spaces or commas</small>' : ""}
          <button>Apply</button>
        </form>
        <div class="dp-methods" role="group" aria-label="Approach">
          ${lesson.methods.map((mode) => `<button type="button" data-method="${mode}">${approaches[mode]}</button>`).join("")}
        </div>
        <button type="button" data-code aria-haspopup="dialog">View code</button>
      </div>
      ${heights ? '<p class="dp-input-error" role="alert"></p>' : ""}
      <p class="dp-method-note"></p>
      <code class="dp-recurrence">${lesson.recurrence}</code>
      ${lesson.jump ? `<section class="dp-jump dp-stair-routes" data-routes aria-label="${heights ? "Frog route animation" : "Stair route animation"}"></section>` : ""}
      ${lesson.jump ? '<section class="dp-jump" aria-label="Jump decisions"></section>' : ""}
      <div class="dp-main">
        <div class="dp-stage">
          <div class="dp-stage-header">
            <h2 data-stage-title></h2>
            <div class="dp-inspect">
              <label>Highlight state <select data-select></select></label>
              <button type="button" data-occurrence>Next call</button>
            </div>
          </div>
          <div class="dp-viewport" data-tree tabindex="0" aria-label="Scrollable call tree"></div>
          <div class="dp-table dp-stage-table" data-stage-table></div>
          <div class="dp-key" data-tree-key>
            <span class="dp-key-current">Current call</span>
            <span class="dp-key-returned">Returned</span>
            <span class="dp-key-hit" hidden>Cache hit</span>
          </div>
          <div data-player></div>
          <div class="dp-step-summary">
            <p class="dp-caption" role="status"></p>
            <button type="button" data-result>Jump to result</button>
          </div>
        </div>
        <aside class="dp-state" aria-label="Execution state">
          <h2>Execution state</h2>
          <dl class="dp-stats"></dl>
          <section data-stack-area>
            <h3>Call stack</h3><p class="dp-stack"></p>
          </section>
          <section data-memo-area hidden>
            <h3>Memo cache</h3><div class="dp-table" data-memo></div>
          </section>
        </aside>
      </div>
    </section>
    <section class="dp-editorial learning-section">
      <h2>Worked explanation</h2>
      ${lesson.editorial.map(([title, text]) => `<article><h3>${title}</h3><p>${text}</p></article>`).join("")}
      ${lesson.problem ? `<p class="dp-practice"><a href="${lesson.problem.href}">Practice on ${lesson.problem.title}</a></p>` : ""}
    </section>`;

  const get = (selector) => host.querySelector(selector);
  const input = get("input");
  const selector = get("[data-select]");
  const nextCall = get("[data-occurrence]");
  const treeHost = get("[data-tree]");
  const label = lesson.stateLabel ?? ((index) => `${lesson.label}(${index})`);
  const routes = lesson.jump
    ? mountRoutes(get("[data-routes]"), lesson.jump)
    : null;
  const paintJumps = lesson.jump
    ? mountJumpTrack(get('[aria-label="Jump decisions"]'), lesson.jump)
    : null;
  const methodButtons = host.querySelectorAll("[data-method]");
  let currentInput = lesson.initial;
  let n;
  let method = lesson.methods[0];
  let trace, tree, visibleStep;
  function paint(event, step) {
    visibleStep = step;
    get("[data-result]").disabled = step === trace.events.length - 1;
    const { calls, stack, seen, table, entries, hits, decisions } = traceState(
      trace.events,
      step,
    );
    paintJumps?.(n, event, decisions);
    const isTable = method === "table";
    const isMemo = method === "memo";
    const selected = selector.value === "" ? null : Number(selector.value);
    const count = seen.get(selected) ?? 0;
    const highlight =
      isTable || selected === null
        ? ""
        : ` ${label(selected)} called ${count} ${count === 1 ? "time" : "times"} so far.`;
    const caption =
      isTable && lesson.jump
        ? jumpTableExplanation(lesson.jump, event)
        : event.text + highlight;
    const status = get(".dp-caption");
    status.textContent = caption;
    status.classList.toggle("dp-caption-table", isTable && !!lesson.jump);
    const stats = isTable
      ? [["Entries filled", table.size]]
      : [
          ["Calls made", entries],
          ["Distinct states", seen.size],
        ];
    if (isMemo) stats.push(["Cache hits", hits]);
    get(".dp-stats").innerHTML = stats
      .map(([name, value]) => `<div><dt>${name}</dt><dd>${value}</dd></div>`)
      .join("");
    if (!isTable) {
      nextCall.disabled = selected === null;
      tree(event.id, calls, selected);
      get(".dp-stack").textContent = stack.length
        ? stack.map((id) => label(trace.calls[id].state)).join(" → ")
        : "Empty";
    }
    if (isTable || isMemo) {
      const tableHost = get(isTable ? "[data-stage-table]" : "[data-memo]");
      const cells = Array.from({ length: n + 1 }, (_, index) => {
        const status =
          index === event.state
            ? "current"
            : event.dependencies?.includes(index)
              ? "dependency"
              : "";
        return `<div class="dp-cell ${status}"><span>${label(index)}</span><strong>${table.get(index) ?? "—"}</strong></div>`;
      }).join("");
      if (isTable && lesson.jump) {
        tableHost.innerHTML = `
          <div class="dp-table dp-jump-table${event.kind === "write" ? " dp-jump-table-writing" : ""}">${cells}</div>
          <p class="dp-table-explanation">${caption}</p>`;
      } else {
        tableHost.innerHTML = cells;
      }
    }
  }

  const playback = player(get("[data-player]"), paint, { showLegend: false });
  function reset() {
    n = lesson.target?.(currentInput) ?? currentInput;
    routes?.update(currentInput);
    trace = dpTrace(lesson, method, currentInput);
    const isTable = method === "table";
    const previous = selector.value;
    selector.replaceChildren(
      new Option("All states", ""),
      ...Array.from(
        { length: n + 1 },
        (_, index) => new Option(label(index), index),
      ),
    );
    selector.value = Number(previous) <= n ? previous : "";
    get(".dp-inspect").hidden =
      treeHost.hidden =
      get("[data-stack-area]").hidden =
        isTable;
    get("[data-stage-table]").hidden = !isTable;
    get("[data-tree-key]").hidden = isTable;
    get(".dp-key-hit").hidden = method !== "memo";
    get("[data-memo-area]").hidden = method !== "memo";
    get("[data-stage-title]").textContent = isTable ? "DP table" : "Call tree";
    get(".dp-method-note").textContent = lesson.notes[method];
    for (const button of methodButtons)
      button.setAttribute("aria-pressed", button.dataset.method === method);
    if (!isTable) tree = callTree(treeHost, trace.calls, label);
    playback.set(trace.events);
  }

  get("form").addEventListener("submit", (event) => {
    event.preventDefault();
    try {
      currentInput = heights ? parseHeights(input.value) : input.valueAsNumber;
      if (heights) {
        input.removeAttribute("aria-invalid");
        get(".dp-input-error").textContent = "";
      }
      reset();
    } catch (error) {
      playback.pause();
      input.setAttribute("aria-invalid", "true");
      get(".dp-input-error").textContent = error.message;
    }
  });
  for (const button of methodButtons) {
    button.onclick = () => {
      if (method === button.dataset.method) return;
      method = button.dataset.method;
      reset();
    };
  }
  selector.onchange = playback.pause;
  get("[data-result]").onclick = () => playback.seek(trace.events.length - 1);
  nextCall.onclick = () => {
    const matches = trace.events.flatMap(({ kind, state }, index) =>
      kind === "call" && state === Number(selector.value) ? [index] : [],
    );
    playback.seek(matches.find((index) => index > visibleStep) ?? matches[0]);
  };
  const codeDialog = mountCodeDialog(host, id, lesson, () => currentInput);
  get("[data-code]").onclick = () => {
    playback.pause();
    routes?.stop();
    codeDialog.open();
  };
  reset();
  return {
    pause() {
      playback.pause();
      routes?.stop();
      codeDialog.close();
    },
    refresh: playback.pause,
  };
}
