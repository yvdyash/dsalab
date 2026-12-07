export function floyd({ graph, state, emit }) {
  const { nodes } = graph;
  const d = Object.fromEntries(
    nodes.map((u) => [
      u,
      Object.fromEntries(nodes.map((v) => [v, u === v ? 0 : Infinity])),
    ]),
  );
  for (const u of nodes)
    for (const { v, w } of graph.adj[u]) d[u][v] = Math.min(d[u][v], w);
  function publish(kind, message, pivot = null) {
    state.matrix = nodes.map((u) => nodes.map((v) => d[u][v]));
    emit(kind, message, pivot);
  }
  publish(
    "Initialize",
    "Start with direct edges, zero on the diagonal and infinity for missing routes.",
  );
  for (const k of nodes) {
    let count = 0,
      example = "";
    for (const u of nodes)
      for (const v of nodes) {
        const cost = d[u][k] + d[k][v];
        if (cost >= d[u][v]) continue;
        example ||= ` For example, ${u} → ${k} → ${v} costs ${cost}.`;
        d[u][v] = cost;
        count++;
      }
    state.order.push(k);
    publish(
      "Pivot",
      `Allow ${k} as an intermediate vertex. Improved pairs: ${count}.${example}`,
      k,
    );
  }
  publish(
    "Result",
    "All pairs are ready. Read each source row against the destination columns.",
  );
}
