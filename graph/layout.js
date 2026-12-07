// Layer each connected region by hop distance; place disconnected regions side by side.
export function positions(graph) {
  const adjacent = Object.fromEntries(graph.nodes.map((v) => [v, []]));
  for (const { u, v } of graph.edges) {
    adjacent[u].push(v);
    adjacent[v].push(u);
  }
  const seen = new Set(),
    layers = [];
  for (const root of graph.nodes) {
    if (seen.has(root)) continue;
    let row = [root];
    seen.add(root);
    while (row.length) {
      layers.push(row);
      const next = [];
      for (const u of row)
        for (const v of adjacent[u]) {
          if (!seen.has(v)) {
            seen.add(v);
            next.push(v);
          }
        }
      row = next;
    }
  }
  const width = Math.max(520, layers.length * 78 + 100);
  const height = Math.max(
    250,
    Math.max(...layers.map((x) => x.length)) * 66 + 90,
  );
  const points = {};
  layers.forEach((row, i) =>
    row.forEach((v, j) => {
      const progress = layers.length === 1 ? 0.5 : i / (layers.length - 1);
      points[v] = {
        x: 52 + progress * (width - 104),
        y: height / 2 + (j - (row.length - 1) / 2) * 68 + (progress - 0.5) * 58,
      };
    }),
  );
  return { width, height, points };
}
