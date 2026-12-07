export function recorder(graph, source) {
  const state = {
    visited: [],
    finished: [],
    order: [],
    work: [],
    values: {},
    marked: [],
    groups: {},
    node: source,
    edge: null,
  };
  const frames = [];
  function emit(kind, message, node = null, edge = null) {
    frames.push(structuredClone({ ...state, kind, message, node, edge }));
  }
  emit("Ready", "Press Play or advance one decision at a time.", source);
  return { graph, state, emit, frames };
}

export function endSearch(ctx, source, target, parent, metric) {
  const { state, emit } = ctx;
  if (target === null) {
    const distances = metric
      ? " · " +
        metric +
        ": " +
        ctx.graph.nodes.map((v) => state.values[v] ?? "∞").join(", ")
      : "";
    emit("Result", "Visit order: " + state.order.join(" → ") + distances);
    return;
  }
  if (!state.order.includes(target))
    return emit("Result", `Vertex ${target} is unreachable from ${source}.`);
  const path = [target];
  while (path[0] !== source) {
    const [previous, edge] = parent[path[0]];
    state.marked.push(edge);
    path.unshift(previous);
  }
  emit(
    "Result",
    "Path: " +
      path.join(" → ") +
      (metric ? ` · ${metric}: ${state.values[target]}` : ""),
    target,
  );
}
