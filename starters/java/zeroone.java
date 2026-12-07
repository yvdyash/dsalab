    static void solve(Graph g, int source, int target) {
        int[] parent = new int[g.adj.size()], distance = new int[g.adj.size()];
        Arrays.fill(parent, -1);
        Arrays.fill(distance, INF);
        Deque<int[]> frontier = new ArrayDeque<>();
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
                if (e.weight == 0) frontier.addFirst(new int[]{candidate, v});
                else frontier.addLast(new int[]{candidate, v});
                trace("relax", v, "Improve " + v + " to " + candidate, e.id);
            }
        }
        report(g, parent, distance, target, "Cost");
    }
