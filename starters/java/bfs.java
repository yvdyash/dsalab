    static void solve(Graph g, int source, int target) {
        int[] parent = new int[g.adj.size()], distance = new int[g.adj.size()];
        Arrays.fill(parent, -1);
        Arrays.fill(distance, INF);
        List<Integer> order = new ArrayList<>();
        Deque<Integer> pending = new ArrayDeque<>();
        order.add(source);
        pending.add(source);
        distance[source] = 0;
        trace("discover", source, "Enqueue " + source);
        while (!pending.isEmpty()) {
            int u = pending.remove();
            trace("pop", u, "Dequeue " + u);
            if (u == target) break;
            for (Edge e : g.adj.get(u)) {
                int v = e.to;
                trace("inspect", u, "Inspect " + u + " to " + v, e.id);
                if (distance[v] != INF) {
                    trace("skip", v, "Already discovered " + v, e.id);
                    continue;
                }
                distance[v] = distance[u] + 1;
                parent[v] = u;
                order.add(v);
                pending.add(v);
                trace("discover", v, "Enqueue " + v + " at distance " + distance[v], e.id);
            }
        }
        printValues("Order", order);
        report(g, parent, distance, target, "Hops");
    }
