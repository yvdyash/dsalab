    static int find(int[] parent, int v) {
        while (parent[v] != v) {
            parent[v] = parent[parent[v]];
            v = parent[v];
        }
        return v;
    }

    static void solve(Graph g, int source, int target) {
        int[] parent = new int[g.adj.size()], size = new int[g.adj.size()];
        for (int v = BASE; v < BASE + g.n; v++) {
            parent[v] = v;
            size[v] = 1;
        }
        List<Edge> sorted = new ArrayList<>(g.edges);
        sorted.sort((a, b) -> a.weight == b.weight
            ? Integer.compare(a.id, b.id) : Integer.compare(a.weight, b.weight));
        int total = 0, groups = g.n;
        for (Edge e : sorted) {
            trace("inspect", e.from, "Consider " + e.from + " to " + e.to + " at weight " + e.weight, e.id);
            int a = find(parent, e.from), b = find(parent, e.to);
            if (a == b) {
                trace("skip", e.to, "Both vertices already belong to one group", e.id);
                continue;
            }
            if (size[a] < size[b]) {
                int swap = a;
                a = b;
                b = swap;
            }
            parent[b] = a;
            size[a] += size[b];
            groups--;
            total += e.weight;
            printValues("Edge", Arrays.asList(e.from, e.to, e.weight));
            trace("accept", e.to, "Merge groups; total cost " + total, e.id);
        }
        System.out.println("Total: " + total);
        System.out.println("Components: " + groups);
    }
