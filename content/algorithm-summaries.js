export const algorithmSummaries = {
  dfs: "Depth-first search follows one branch as far as it can, then backtracks to try the next unseen neighbor. The stack shows the path it’s currently exploring. Use it to find which vertices you can reach from the start or to return the first path it finds to a target.",
  bfs: "Breadth-first search explores in layers. A queue ensures it visits vertices one edge away before moving to vertices two edges away. When each edge counts as one step, this gives the fewest edges needed to reach each vertex and lets you reconstruct a shortest path to a target.",
  components:
    "Start a search at an unvisited vertex and group every vertex it reaches. Repeat until every vertex belongs to a group. In an undirected graph, these groups show which vertices can reach each other, and an isolated vertex forms a group of its own.",
  kahn: "Start with vertices that have no outstanding prerequisites. Each time you process a vertex, remove its outgoing dependencies and check what has become ready. The result is a valid prerequisite order, or a report that a directed cycle prevents a complete order.",
  dijkstra:
    "Keep a tentative cost for each vertex and process the cheapest available one first. When going through that vertex gives a cheaper route to a neighbor, update the neighbor’s cost. With nonnegative edge weights, this finds minimum costs from one start and can reconstruct a cheapest route to a target.",
  zeroone:
    "Use a queue that can accept entries at either end. A cheaper route through a zero-cost edge goes to the front, and a cheaper route through a cost-one edge goes to the back. This finds minimum costs from the start when every edge costs exactly 0 or 1.",
  kruskal:
    "Sort undirected edges by weight and add an edge only when it joins two groups that are still separate. That rule avoids cycles while keeping the total cost as low as possible. The result is a minimum spanning tree for a connected graph, or a forest for a disconnected graph.",
  bipartite:
    "Give a starting vertex one team, then give each unassigned neighbor the opposite team. Repeat for every disconnected group. If an edge ever joins two vertices on the same team, a valid split is impossible. Otherwise the algorithm returns a team for every vertex.",
  floyd:
    "Start with a table of direct travel costs. Allow one more intermediate vertex on each pass, and update every pair whose route becomes cheaper through it. The final table gives the shortest distance from every source to every destination, making repeated distance queries quick.",
};
