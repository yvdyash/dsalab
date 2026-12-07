    static void report(Graph g, int[] parent, int[] distance, int target, String unit) {
        if (target < 0) {
            if (unit.isEmpty()) return;
            StringBuilder line = new StringBuilder("Distances:");
            for (int v = BASE; v < BASE + g.n; v++)
                line.append(' ').append(distance[v] == INF ? "INF" : String.valueOf(distance[v]));
            System.out.println(line);
            return;
        }
        if (distance[target] == INF) {
            System.out.println("Path: Unreachable");
            return;
        }
        List<Integer> path = new ArrayList<>();
        for (int v = target; v >= 0; v = parent[v]) path.add(v);
        Collections.reverse(path);
        printValues("Path", path);
        System.out.println((unit.isEmpty() ? "Hops" : unit) + ": " + distance[target]);
    }
