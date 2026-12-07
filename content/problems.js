export const problems = {
  dfs: [
    "Round Trip",
    1669,
    "Find and print a cycle",
    "The DFS animation teaches the active path. For the judge, start DFS from every unvisited city and keep a parent array. On an edge to an active ancestor, walk parents back to that ancestor and close the route. Skip the incoming edge in an undirected graph.",
  ],
  bfs: [
    "Message Route",
    1667,
    "Find a route with the fewest hops",
    "Model each connection as an undirected edge. Run BFS from 1 to n and reconstruct parents. Print the number of vertices in the path, which is one more than its hop count. Print IMPOSSIBLE if n was never reached.",
  ],
  components: [
    "Building Roads",
    1666,
    "Connect every component with the fewest new roads",
    "Save one representative from each component. Join the representatives in a chain. Each new road reduces the component count by at most one, so exactly c − 1 roads are necessary and sufficient.",
  ],
  kahn: [
    "Course Schedule",
    1679,
    "Produce a valid prerequisite order",
    "Turn each requirement a before b into a → b. Emit vertices using a zero-indegree queue. Print the order only when it includes all n courses. Otherwise print IMPOSSIBLE.",
  ],
  dijkstra: [
    "Shortest Routes I",
    1671,
    "Find the cheapest route from one city to every city",
    "Store the input as directed edges. Run from city 1 and print distances by city label. Use 64-bit integers in C++ or Java because a path can exceed 2³¹ − 1.",
  ],
  zeroone: [
    "Minimum Cost to Make at Least One Valid Path in a Grid",
    "https://leetcode.com/problems/minimum-cost-to-make-at-least-one-valid-path-in-a-grid/",
    "Minimize arrow changes in an implicit graph",
    "Treat each cell as a vertex with edges to its in-bounds neighbors. Moving along its arrow costs 0. Moving in another direction costs 1. Run 0–1 BFS from the top-left cell and return the distance to the bottom-right cell.",
  ],
  kruskal: [
    "Road Reparation",
    1675,
    "Connect the network at minimum total cost",
    "Sort roads by cost and use disjoint-set union. Print the sum when exactly n − 1 edges were accepted. If more than one component remains, print IMPOSSIBLE. Use a 64-bit total.",
  ],
  bipartite: [
    "Building Teams",
    1668,
    "Split vertices into two teams",
    "Color every component, including isolated vertices. An edge inside one team means IMPOSSIBLE. Otherwise print labels 1 and 2 in pupil order.",
  ],
  floyd: [
    "Shortest Routes II",
    1672,
    "Answer many shortest-path queries",
    "Read n, m and q. Keep the cheapest parallel road in both directions. Fill a 64-bit distance matrix once, then answer each query with one lookup. Print −1 for an unreachable pair.",
  ],
};
export function problemUrl(id) {
  if (typeof id === "string") return id;
  return "https://cses.fi/problemset/task/" + id + "/";
}
