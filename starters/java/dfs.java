    static void solve(Graph g, int source, int target) {
        int[] parent = new int[g.adj.size()], depth = new int[g.adj.size()];
        Arrays.fill(parent, -1);
        Arrays.fill(depth, INF);
        List<Integer> order = new ArrayList<>();
        // Each frame stores the current vertex and its next neighbor index.
        Deque<int[]> stack = new ArrayDeque<>();
        stack.push(new int[]{source, 0});
        depth[source] = 0;
        order.add(source);
        trace("enter", source, "Enter " + source);
        while (!stack.isEmpty()) {
            int[] frame = stack.peek();
            int u = frame[0];
            if (u == target) break;
            if (frame[1] == g.adj.get(u).size()) {
                stack.pop();
                trace("finish", u, "Backtrack from " + u);
                continue;
            }
            Edge e = g.adj.get(u).get(frame[1]++);
            int v = e.to;
            trace("inspect", u, "Inspect " + u + " to " + v, e.id);
            if (depth[v] != INF) {
                trace("skip", v, "Already visited " + v, e.id);
                continue;
            }
            depth[v] = depth[u] + 1;
            parent[v] = u;
            order.add(v);
            stack.push(new int[]{v, 0});
            trace("enter", v, "Enter " + v, e.id);
        }
        printValues("Order", order);
        report(g, parent, depth, target, "");
    }
