import { endSearch } from "./trace.js";
export function dfs(ctx, source, target) {
  const { graph, state, emit } = ctx,
    parent = {},
    stack = [];
  function enter(v) {
    stack.push({ v, next: 0 });
    state.work.push(v);
    state.visited.push(v);
    state.order.push(v);
    emit("Enter", `Enter vertex ${v} and push it onto the active path.`, v);
  }
  enter(source);
  while (stack.length) {
    const frame = stack.at(-1),
      u = frame.v;
    if (u === target) break;
    const edge = graph.adj[u][frame.next++];
    if (!edge) {
      stack.pop();
      state.work.pop();
      state.finished.push(u);
      emit(
        "Backtrack",
        `All neighbors of ${u} have been inspected. Backtrack.`,
        u,
      );
      continue;
    }
    const { v, id } = edge;
    emit("Inspect", `Inspect edge ${u} → ${v}.`, u, id);
    if (state.visited.includes(v))
      emit("Skip", `Vertex ${v} was already discovered.`, v, id);
    else {
      parent[v] = [u, id];
      enter(v);
    }
  }
  endSearch(ctx, source, target, parent, "");
}
