export function kruskal({ graph, state, emit }) {
  let total = 0;
  state.groups = Object.fromEntries(graph.nodes.map((v) => [v, v]));
  const sorted = [...graph.edges].sort((a, b) => a.w - b.w || a.id - b.id);
  state.work = sorted.map((e) => e.u + "–" + e.v);
  emit("Sort", "Sort edges by weight, breaking ties by input order.");
  for (const { u, v, w, id } of sorted) {
    state.work.shift();
    emit("Inspect", `Inspect ${u}–${v} at weight ${w}.`, u, id);
    const a = state.groups[u],
      b = state.groups[v];
    if (a === b) {
      emit("Skip", "Both endpoints already belong to the same group.", v, id);
      continue;
    }
    for (const node of graph.nodes)
      if (state.groups[node] === b) state.groups[node] = a;
    total += w;
    state.marked.push(id);
    emit("Accept", `Merge the groups. Total weight is now ${total}.`, v, id);
  }
  const count = new Set(Object.values(state.groups)).size;
  emit(
    "Result",
    `Minimum spanning ${count === 1 ? "tree" : "forest"} · cost ${total} · ${count} component(s).`,
  );
}
