void solve(const Graph& g, int source, int target) {
    vector<int> parent(g.adj.size(), -1), depth(g.adj.size(), INF);
    vector<int> order{source};
    // A frame holds the active vertex and the index of its next neighbor.
    vector<pair<int, size_t>> stack{{source, 0}};
    depth[source] = 0;
    trace("enter", source, "Enter " + to_string(source));
    while (!stack.empty()) {
        auto& [u, next] = stack.back();
        if (u == target) break;
        if (next == g.adj[u].size()) {
            trace("finish", u, "Backtrack from " + to_string(u));
            stack.pop_back();
            continue;
        }
        Edge e = g.adj[u][next++];
        int v = e.to;
        trace("inspect", u, "Inspect " + to_string(u) + " to " + to_string(v), e.id);
        if (depth[v] != INF) {
            trace("skip", v, "Already visited " + to_string(v), e.id);
            continue;
        }
        depth[v] = depth[u] + 1;
        parent[v] = u;
        order.push_back(v);
        stack.emplace_back(v, 0);
        trace("enter", v, "Enter " + to_string(v), e.id);
    }
    printValues("Order", order);
    report(g, parent, depth, target, "");
}
