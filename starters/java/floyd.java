    static void solve(Graph g, int source, int target) {
        long inf = 1L << 60;
        int end = BASE + g.n;
        long[][] d = new long[end][end];
        for (int u = BASE; u < end; u++) {
            Arrays.fill(d[u], inf);
            d[u][u] = 0;
            for (Edge e : g.adj.get(u)) d[u][e.to] = Math.min(d[u][e.to], e.weight);
        }
        for (int k = BASE; k < end; k++) {
            for (int u = BASE; u < end; u++)
                for (int v = BASE; v < end; v++)
                    d[u][v] = Math.min(d[u][v], d[u][k] + d[k][v]);
            trace("pivot", k, "Allowed intermediate vertex " + k);
        }
        for (int u = BASE; u < end; u++) {
            StringBuilder row = new StringBuilder("From ").append(u).append(':');
            for (int v = BASE; v < end; v++)
                row.append(' ').append(d[u][v] == inf ? "INF" : Long.toString(d[u][v]));
            System.out.println(row);
        }
    }
