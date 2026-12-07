export function kahn({ graph, state, emit }) {
  for (const v of graph.nodes) state.values[v] = 0;
  for (const { v } of graph.edges) state.values[v]++;
  state.work = graph.nodes.filter((v) => state.values[v] === 0);
  emit("Initialize", "Enqueue every vertex with zero remaining prerequisites.");
  while (state.work.length) {
    const u = state.work.shift();
    state.order.push(u);
    state.finished.push(u);
    emit("Emit", `Place ${u} next in the topological order.`, u);
    for (const { v, id } of graph.adj[u]) {
      state.values[v]--;
      if (state.values[v] === 0) state.work.push(v);
      emit(
        "Inspect",
        `Remove dependency ${u} → ${v}. Remaining prerequisites: ${state.values[v]}.`,
        u,
        id,
      );
    }
  }
  const blocked = graph.nodes.filter((v) => state.values[v] > 0);
  emit(
    "Result",
    blocked.length
      ? "Cycle detected. Blocked vertices: " + blocked.join(", ")
      : "Topological order: " + state.order.join(" → "),
  );
}
