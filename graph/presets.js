const rows = {
  branching: [
    [1, 2],
    [1, 3],
    [2, 4],
    [3, 4],
    [4, 5],
    [4, 6],
    [5, 7],
    [6, 7],
  ],
  components: [
    [1, 2],
    [2, 3],
    [3, 1],
    [4, 5],
    [5, 6],
  ],
  kahn: [
    [1, 3],
    [2, 3],
    [2, 4],
    [3, 5],
    [4, 5],
    [5, 6],
    [5, 7],
  ],
  dijkstra: [
    [1, 2, 8],
    [1, 3, 2],
    [3, 2, 1],
    [2, 4, 2],
    [3, 5, 6],
    [4, 6, 1],
    [5, 6, 3],
    [6, 7, 2],
  ],
  zeroone: [
    [1, 2, 1],
    [1, 3, 0],
    [3, 2, 0],
    [2, 4, 1],
    [3, 5, 1],
    [5, 6, 0],
    [4, 6, 1],
    [6, 7, 0],
  ],
  kruskal: [
    [1, 2, 1],
    [2, 3, 2],
    [1, 3, 3],
    [3, 4, 4],
    [4, 5, 1],
    [5, 6, 2],
    [4, 6, 3],
    [6, 7, 5],
  ],
};
rows.teams = [
  [1, 2],
  [1, 3],
  [2, 4],
  [3, 4],
  [5, 6],
];
rows.floyd = [
  [1, 2, 5],
  [1, 3, 12],
  [2, 3, 3],
  [3, 4, 1],
  [4, 5, 6],
  [5, 6, 2],
];
rows.cycle = [...rows.kahn, [6, 5]];
export const presets = Object.fromEntries(
  Object.entries(rows).map(([id, edges]) => [
    id,
    {
      text: ["7 " + edges.length, ...edges.map((row) => row.join(" "))].join(
        "\n",
      ),
      directed: ["kahn", "cycle", "dijkstra", "zeroone"].includes(id),
      weighted: edges[0].length === 3,
      base: 1,
    },
  ]),
);
export const presetNames = {
  branching: "Branching graph",
  teams: "Two teams and an isolate",
  floyd: "All-pairs road network",
  components: "Disconnected islands",
  kahn: "Dependency graph",
  cycle: "Directed cycle",
  dijkstra: "Improving route",
  zeroone: "Binary weights",
  kruskal: "Weighted cycles",
};
