import { attachCamera } from "./camera.js";
import { edgeMarkup } from "./edge.js";
import { positions } from "../graph/layout.js";
import { icon } from "./icons.js";
let serial = 0;
export function stage(host, graph, { interactive = true } = {}) {
  const key = "arrow" + serial++;
  const layout = positions(graph);
  host.innerHTML = `<svg class="graph-svg" role="img" aria-label="Graph drawing" preserveAspectRatio="xMidYMid meet"></svg><span class="stage-meta">${graph.n} vertices · ${graph.edges.length} edges</span>${interactive ? `<div class="zoom"><button aria-label="Zoom out">−</button><button aria-label="Zoom in">+</button><button aria-label="Fit graph">${icon("fit")}</button></div>` : ""}`;
  const svg = host.querySelector("svg");
  if (interactive) attachCamera(host, svg, layout);
  else {
    svg.setAttribute("viewBox", `0 0 ${layout.width} ${layout.height}`);
    svg.style.touchAction = "auto";
  }
  return (frame) => {
    const nodes = graph.nodes.map((v) => {
      const { x, y } = layout.points[v],
        active = frame.node === v,
        finished = frame.finished?.includes(v),
        seen = frame.visited?.includes(v);
      const group = frame.groups?.[v];
      const fill = active
        ? "#d5f69a"
        : finished
          ? "#176451"
          : group != null
            ? `hsl(${(group * 71 + 68) % 360} 44% 85%)`
            : seen
              ? "#d8ecdc"
              : "#fff";
      return `<g transform="translate(${x} ${y})"><title>Vertex ${v}${group == null ? "" : ", group " + group}</title>${active ? '<circle r="24" fill="none" stroke="#83ad71" stroke-width="1.8"/>' : ""}<circle r="18" fill="${fill}" stroke="#315e4d" stroke-width="2"/><text text-anchor="middle" dy=".34em" fill="${finished && !active ? "white" : "#163c2e"}" font-size="16" font-weight="650" font-family="monospace">${v}</text>${finished ? '<text x="13" y="-13" fill="#063c2f" font-size="14">✓</text>' : ""}</g>`;
    });
    svg.innerHTML =
      `<defs><marker id="${key}" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="5" markerHeight="5" orient="auto"><path d="m0 0 10 5-10 5z" fill="#45795e"/></marker></defs>` +
      graph.edges
        .map((e) => edgeMarkup(e, frame, graph, layout, key))
        .join("") +
      nodes.join("");
  };
}
