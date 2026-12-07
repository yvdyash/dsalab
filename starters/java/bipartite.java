    static void assignTeam(int[] team, Queue<Integer> pending, int v, int color, int edge) {
        team[v] = color;
        pending.add(v);
        trace("discover", v, "Assign vertex " + v + " to team " + color, edge);
    }

    static void solve(Graph g, int source, int target) {
        int[] team = new int[g.adj.size()];
        for (int root = BASE; root < BASE + g.n; root++) {
            if (team[root] != 0) continue;
            Queue<Integer> pending = new ArrayDeque<>();
            assignTeam(team, pending, root, 1, -1);
            while (!pending.isEmpty()) {
                int u = pending.remove();
                trace("pop", u, "Check the neighbors of " + u);
                for (Edge e : g.adj.get(u)) {
                    int v = e.to;
                    trace("inspect", u, "Vertices " + u + " and " + v + " need opposite teams", e.id);
                    if (team[u] == team[v]) {
                        System.out.println("IMPOSSIBLE");
                        return;
                    }
                    if (team[v] == 0) assignTeam(team, pending, v, 3 - team[u], e.id);
                }
            }
        }
        List<Integer> teams = new ArrayList<>();
        for (int v = BASE; v < BASE + g.n; v++) teams.add(team[v]);
        printValues("Teams", teams);
    }
