import { endSearch } from "./trace.js";
export function bfs(ctx, source, target, components = false) {
  const { graph, state, emit } = ctx,
    parent = {},
    groups = [];
  for (const root of components ? graph.nodes : [source]) {
    if (state.visited.includes(root)) continue;
    const group = [];
    groups.push(group);
    function discover(v, distance, edge = null) {
      state.work.push(v);
      state.visited.push(v);
      state.order.push(v);
      group.push(v);
      if (components) state.groups[v] = groups.length;
      else state.values[v] = distance;
      emit(
        "Discover",
        `Enqueue ${v}. ${components ? "Component " + groups.length : "Distance " + distance + " hops"}.`,
        v,
        edge,
      );
    }
    discover(root, 0);
    while (state.work.length) {
      const u = state.work.shift();
      emit("Dequeue", `Take ${u} from the front of the queue.`, u);
      if (!components && u === target)
        return endSearch(ctx, source, target, parent, "Hops");
      for (const { v, id } of graph.adj[u]) {
        emit("Inspect", `Inspect edge ${u} → ${v}.`, u, id);
        if (state.visited.includes(v))
          emit(
            "Skip",
            `Vertex ${v} was already discovered. Keep its parent.`,
            v,
            id,
          );
        else {
          parent[v] = [u, id];
          discover(v, (state.values[u] ?? 0) + 1, id);
        }
      }
      state.finished.push(u);
      emit("Finish", `Finished scanning ${u}.`, u);
    }
  }
  if (components)
    emit(
      "Result",
      groups.length +
        " components: " +
        groups.map((g) => "[" + g.join(", ") + "]").join("  "),
    );
  else endSearch(ctx, source, target, parent, "Hops");
}
