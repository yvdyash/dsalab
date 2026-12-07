export function parseGraph(text, settings) {
  const rows = text
    .split(/\r?\n/)
    .map((line, i) => ({ line: i + 1, words: line.trim().split(/\s+/) }))
    .filter((row) => row.words[0]);
  function read(row, length) {
    if (
      !row ||
      row.words.length !== length ||
      row.words.some((x) => !/^-?\d+$/.test(x))
    )
      throw Error(`Line ${row?.line ?? 1}: expected ${length} integers.`);
    return row.words.map(Number);
  }
  const [n, m] = read(rows[0], 2);
  if (n < 1 || n > 30 || m < 0 || m > 60)
    throw Error("Line 1: use 1–30 vertices and 0–60 edges.");
  if (rows.length !== m + 1)
    throw Error(
      `Line 1 declares ${m} edges. Found ${rows.length - 1} edge rows.`,
    );
  const { base, weighted, directed } = settings;
  const nodes = Array.from({ length: n }, (_, i) => i + base);
  const adj = Object.fromEntries(nodes.map((v) => [v, []]));
  const edges = rows.slice(1).map((row, id) => {
    const [u, v, w = 1] = read(row, weighted ? 3 : 2);
    if (!nodes.includes(u) || !nodes.includes(v))
      throw Error(`Line ${row.line}: use endpoints ${base}–${nodes.at(-1)}.`);
    if (Math.abs(w) > 1000000)
      throw Error(`Line ${row.line}: weight exceeds the limit of ±1,000,000.`);
    adj[u].push({ v, w, id });
    if (!directed && u !== v) adj[v].push({ v: u, w, id });
    return { u, v, w, id };
  });
  return { n, base, directed, weighted, nodes, edges, adj, text };
}

export function incompatibility(id, g) {
  if (id === "kahn" && !g.directed)
    return "Topological sorting needs directed edges.";
  if (["components", "kruskal", "bipartite"].includes(id) && g.directed)
    return "This algorithm needs an undirected graph.";
  if (id === "floyd" && g.edges.some((e) => e.w < 0))
    return "This Floyd–Warshall lesson uses nonnegative weights.";
  if (id === "dijkstra" && g.edges.some((e) => e.w < 0))
    return "Dijkstra requires nonnegative edge weights.";
  if (id === "zeroone" && g.edges.some((e) => ![0, 1].includes(e.w)))
    return "0–1 BFS requires weights of 0 or 1.";
  return "";
}
