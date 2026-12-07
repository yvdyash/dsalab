    static void solve(Graph g, int source, int target) {
        boolean[] seen = new boolean[g.adj.size()];
        int count = 0;
        for (int root = BASE; root < BASE + g.n; root++) {
            if (seen[root]) continue;
            count++;
            List<Integer> group = new ArrayList<>();
            Deque<Integer> pending = new ArrayDeque<>();
            pending.add(root);
            seen[root] = true;
            trace("enter", root, "Start component " + count);
            while (!pending.isEmpty()) {
                int u = pending.remove();
                group.add(u);
                trace("pop", u, "Visit " + u + " in component " + count);
                for (Edge e : g.adj.get(u)) {
                    trace("inspect", u, "Inspect " + u + " to " + e.to, e.id);
                    if (seen[e.to]) continue;
                    seen[e.to] = true;
                    pending.add(e.to);
                    trace("discover", e.to, "Enqueue " + e.to, e.id);
                }
            }
            printValues("Component " + count, group);
        }
        System.out.println("Components: " + count);
    }
