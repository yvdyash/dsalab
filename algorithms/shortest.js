import { endSearch } from "./trace.js";
import { MinHeap } from "./min-heap.js";
export function shortest(ctx, source, target, binary = false) {
  const { graph, state, emit } = ctx,
    parent = {},
    heap = new MinHeap();
  const pending = binary ? [] : heap.entries;
  function push(v, d, w) {
    if (!binary) heap.push({ v, d });
    else if (w === 0) pending.unshift({ v, d });
    else pending.push({ v, d });
  }
  function step(kind, message, node, edge) {
    state.work = pending.map(({ v, d }) => v + " : " + d);
    emit(kind, message, node, edge);
  }
  state.values[source] = 0;
  push(source, 0, 0);
  step("Initialize", `Start at ${source} with cost 0.`, source);
  while (pending.length) {
    const { v: u, d } = binary ? pending.shift() : heap.take();
    if (d !== state.values[u]) {
      step("Skip", `Stale entry for ${u} at cost ${d}.`, u);
      continue;
    }
    state.order.push(u);
    state.finished.push(u);
    step("Finalize", `The minimum cost to ${u} is ${d}.`, u);
    if (u === target) break;
    for (const { v, w, id } of graph.adj[u]) {
      step("Inspect", `Inspect ${u} → ${v} with weight ${w}.`, u, id);
      const cost = d + w;
      if (cost >= (state.values[v] ?? Infinity)) {
        step("Skip", `Cost ${cost} does not improve ${v}.`, v, id);
        continue;
      }
      state.values[v] = cost;
      parent[v] = [u, id];
      if (!state.visited.includes(v)) state.visited.push(v);
      push(v, cost, w);
      step("Relax", `Improve ${v} to cost ${cost} via ${u}.`, v, id);
    }
  }
  endSearch(ctx, source, target, parent, "Cost");
}
