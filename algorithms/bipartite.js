export function bipartite({ graph, state, emit }) {
  for (const root of graph.nodes) {
    if (state.groups[root]) continue;
    function assign(v, team, edge = null) {
      state.groups[v] = team;
      state.work.push(v);
      emit("Discover", `Assign vertex ${v} to team ${team}.`, v, edge);
    }
    assign(root, 1);
    while (state.work.length) {
      const u = state.work.shift();
      state.order.push(u);
      emit("Dequeue", `Check the neighbors of ${u}.`, u);
      for (const { v, id } of graph.adj[u]) {
        emit("Inspect", `Vertices ${u} and ${v} need opposite teams.`, u, id);
        if (state.groups[u] === state.groups[v]) {
          state.marked.push(id);
          emit(
            "Result",
            `Impossible: ${u} and ${v} both have team ${state.groups[u]}.`,
            v,
            id,
          );
          return;
        }
        if (!state.groups[v]) assign(v, 3 - state.groups[u], id);
      }
    }
  }
  emit("Result", "Teams: " + graph.nodes.map((v) => state.groups[v]).join(" "));
}
