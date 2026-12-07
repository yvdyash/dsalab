    static void solve(Graph g, int source, int target) {
        int[] indegree = new int[g.adj.size()];
        for (Edge e : g.edges) indegree[e.to]++;
        Deque<Integer> ready = new ArrayDeque<>();
        List<Integer> order = new ArrayList<>();
        for (int v = BASE; v < BASE + g.n; v++)
            if (indegree[v] == 0) ready.add(v);
        while (!ready.isEmpty()) {
            int u = ready.remove();
            order.add(u);
            trace("pop", u, "Emit " + u);
            for (Edge e : g.adj.get(u)) {
                int v = e.to;
                indegree[v]--;
                trace("inspect", u, "Vertex " + v + " has " + indegree[v] + " prerequisites left", e.id);
                if (indegree[v] == 0) {
                    ready.add(v);
                    trace("discover", v, "Enqueue " + v, e.id);
                }
            }
        }
        printValues("Order", order);
        System.out.println("Status: " + (order.size() == g.n ? "Complete" : "Cycle"));
    }
