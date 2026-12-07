    static void solve(Graph g, int source, int target) {
        int[] parent = new int[g.adj.size()], distance = new int[g.adj.size()];
        Arrays.fill(parent, -1);
        Arrays.fill(distance, INF);
        // Each entry holds the insertion cost and vertex. Break ties by vertex.
        PriorityQueue<int[]> frontier = new PriorityQueue<>((a, b) ->
            a[0] == b[0] ? Integer.compare(a[1], b[1]) : Integer.compare(a[0], b[0]));
        frontier.add(new int[]{0, source});
        distance[source] = 0;
        while (!frontier.isEmpty()) {
            int[] entry = frontier.remove();
            int cost = entry[0], u = entry[1];
            if (cost != distance[u]) {
                trace("skip", u, "Discard stale cost " + cost);
                continue;
            }
            trace("pop", u, "Finalize " + u + " at cost " + cost);
            if (u == target) break;
            for (Edge e : g.adj.get(u)) {
                int v = e.to, candidate = cost + e.weight;
                trace("inspect", u, "Try " + u + " to " + v + " at cost " + candidate, e.id);
                if (candidate >= distance[v]) {
                    trace("skip", v, "No improvement for " + v, e.id);
                    continue;
                }
                distance[v] = candidate;
                parent[v] = u;
                frontier.add(new int[]{candidate, v});
                trace("relax", v, "Improve " + v + " to " + candidate, e.id);
            }
        }
        report(g, parent, distance, target, "Cost");
    }
