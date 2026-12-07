import { recorder } from "./trace.js";
import { dfs } from "./dfs.js";
import { bfs } from "./bfs.js";
import { kahn } from "./kahn.js";
import { shortest } from "./shortest.js";
import { kruskal } from "./kruskal.js";
import { bipartite } from "./bipartite.js";
import { floyd } from "./floyd.js";
export const catalog = {
  dfs: ["Depth-first search", "Traversal", "Call stack", "branching"],
  bfs: ["Breadth-first search", "Traversal", "Queue", "branching"],
  components: ["Connected components", "Traversal", "Queue", "components"],
  kahn: ["Topological sort", "Ordering", "Ready queue", "kahn"],
  dijkstra: ["Dijkstra", "Shortest paths", "Priority queue", "dijkstra"],
  zeroone: ["0–1 BFS", "Shortest paths", "Deque", "zeroone"],
  bipartite: ["Bipartite check", "Traversal", "Queue", "teams"],
  floyd: ["Floyd–Warshall", "Shortest paths", null, "floyd"],
  kruskal: ["Kruskal", "Spanning trees", "Sorted edges", "kruskal"],
};
export function hasSource(id) {
  return !["components", "kahn", "kruskal", "bipartite", "floyd"].includes(id);
}
export function trace(id, graph, source, target = null) {
  const ctx = recorder(graph, hasSource(id) ? source : null);
  const run = {
    dfs,
    bfs,
    kahn,
    kruskal,
    bipartite,
    floyd,
    dijkstra: shortest,
    components: (c, s, t) => bfs(c, s, t, true),
    zeroone: (c, s, t) => shortest(c, s, t, true),
  };
  run[id](ctx, source, target);
  return ctx.frames;
}
