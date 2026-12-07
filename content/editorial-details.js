// Each lesson adds a decision rule, a hand trace and a way to test the invariant.
export const details = {
  dfs: [
    "Use DFS when you need reachability, an active ancestry path, or entry and exit times. Use BFS if every edge costs one and the question asks for a shortest path.",
    "For each stack frame store (vertex, next neighbor). On entering a vertex, mark it discovered. Inspect one edge at a time. Pop only after the final outgoing edge. The frame below can then resume at the next neighbor.",
    "On the branching preset, DFS enters 1, 2, 4, 3. Vertex 3 has no unseen neighbor, so the active stack returns to [1, 2, 4]. Next comes 5. Try target 3 and predict the returned parent chain before advancing.",
    "Distinguish a vertex currently on the stack from one whose scan finished. That distinction matters for directed cycle detection. On a long chain prefer an explicit stack to avoid the language’s recursion-depth limit.",
  ],
  bfs: [
    "Choose BFS when every move costs one and the task asks for the fewest moves. The vertices can be implicit states such as grid cells or puzzle positions.",
    "Initialize d[source] = 0. Dequeue u. For each unseen v, set d[v] = d[u] + 1 and parent[v] = u before enqueueing it. A parent chain decreases distance by one at every step.",
    "After processing 1 on the branching graph, the queue contains [2, 3]. Vertex 2 discovers 4. When 3 inspects 4, its distance and parent stay unchanged. The destination 7 has distance 4 and one valid route is 1 → 2 → 4 → 5 → 7.",
    "Mark on enqueue or a diamond can enqueue the same state twice. Decide whether your answer counts edges or vertices. A path from 1 to itself uses zero edges and one vertex.",
  ],
  components: [
    "An undirected connected component is a maximal set of mutually reachable vertices. Directed graphs need a different notion if both directions of reachability are required.",
    "Scan vertices in label order. Each time a vertex is still unassigned, start a traversal and use one group label for everything that traversal reaches. A previously assigned vertex cannot belong to the new group.",
    "The disconnected preset gives three searches starting at 1, 4 and 7. Try adding 3–4. The first search now reaches both earlier groups, and the number of components decreases from three to two.",
    "Build the adjacency list for all n vertices, including labels absent from edge rows. A graph with n vertices and zero edges has n components.",
  ],
  kahn: [
    "Use topological order for prerequisites and for dynamic programming where a state must be processed after its dependencies.",
    "Maintain remaining indegree. Initialize a queue with zero-indegree vertices. Removing u deletes its outgoing edges, possibly releasing new ready vertices. If vertices remain and none is ready, following a remaining prerequisite repeatedly must revisit a vertex.",
    "In the dependency preset, 5 receives edges from both 3 and 4. Processing 3 reduces its remaining indegree to one. Only processing 4 releases it. In the cycle preset, 7 also gets blocked, though it is outside the cycle.",
    "Build an edge from prerequisite to dependent. A blocked vertex need not be on the cycle. Multiple valid answers are common, and a FIFO queue gives one of them.",
  ],
  dijkstra: [
    "Choose this for one source and nonnegative costs. A zero-cost edge is fine. A negative edge can make a later detour cheaper than a finalized answer.",
    "Treat each tentative distance as the cost of a route already discovered. Among unsettled vertices, take the smallest tentative cost. Any unknown route would first cross to an unsettled vertex, and its nonnegative suffix cannot reduce that prefix cost.",
    "From 1, the first entry for 2 costs 8. Pop 3 at cost 2, improve 2 to 3, and push another entry. The previous entry for 2 can remain in the heap, but it must be skipped when extracted. From 1 to 7 the final cost is 8.",
    "Check that the popped cost still equals the stored distance before processing an entry or stopping at the target. Use 64-bit distances for contest constraints and guard additions involving an infinity sentinel.",
  ],
  zeroone: [
    "Use this when each transition is free or costs one. For an implicit example, model each cell as a vertex and charge 0 when following a cell’s arrow and 1 when moving to a different neighbor.",
    "Maintain a deque of tentative entries. A zero-cost relaxation belongs to the current distance layer, so push it to the front. A one-cost relaxation belongs to the next layer, so push it to the back.",
    "On the binary-weight preset, 1 first offers cost 1 to vertex 2. The zero-cost edge to 3 puts 3 at the front. From 3 you can improve 2 to cost 0. Predict where both entries for 2 sit in the deque.",
    "Allow strict improvements even when the destination was discovered earlier. Treat an entry as stale if its recorded cost differs from the current best. Switch to Dijkstra when a transition can cost more than one.",
  ],
  kruskal: [
    "Use Kruskal to connect all vertices at minimum total edge cost in an undirected graph. Individual paths in the resulting tree may be longer than shortest paths in the original graph.",
    "Initially every vertex is a separate set. In increasing weight order, accept an edge only when its endpoints have different representatives. Path compression and union by size keep representative lookups fast.",
    "On the weighted preset, the weight-1 and weight-2 edges connect 1, 2 and 3. By the time the edge 1–3 of weight 3 appears, its endpoints already share a representative. Skipping it avoids a cycle.",
    "Count accepted edges or remaining components before declaring a spanning tree. A disconnected input yields a minimum spanning forest. Equal weights can produce different optimal trees.",
  ],
  bipartite: [
    "Translate each pair that must be separated into an undirected edge. The graph is bipartite exactly when it can be assigned two teams with every edge crossing between them.",
    "Give an uncolored root team 1. Whenever an edge reaches an uncolored neighbor, its team is forced to be 3 − team[u]. If an edge joins two vertices on the same team, the traversal paths together with that edge contain an odd cycle.",
    "In the teams preset, 1 and 4 land on one team, 2 and 3 on the other. Vertices 5 and 6 form a separate component and vertex 7 may take either team. Add edge 2–3 and update the edge count to see the conflict.",
    "Run BFS from every uncolored vertex. Isolates still need a team and a self-loop is an immediate contradiction. Parallel edges are harmless because they repeat the same requirement.",
  ],
  floyd: [
    "Use Floyd–Warshall when the graph is small enough for a square matrix and many queries need distances between arbitrary pairs. This lesson uses nonnegative weights.",
    "After processing pivot k, d[u][v] is the best cost whose internal vertices belong to the processed pivots. An optimum either avoids k or goes through it, so update with min(d[u][v], d[u][k] + d[k][v]).",
    "In the road preset, d[1][3] starts at 12. After allowing vertex 2, it becomes 8 via 1 → 2 → 3. Later, allowing 3 makes the route from 1 to 4 cost 9. The row for isolated vertex 7 stays infinite away from the diagonal.",
    "Keep the pivot loop outermost. Initialize the diagonal to zero and use the minimum of parallel edges. In native code use a wide type and a safe infinity sentinel.",
  ],
};
