void solve(const Graph& g, int source, int target) {
    vector<int> indegree(g.adj.size()), order;
    for (const Edge& e : g.edges) ++indegree[e.to];
    queue<int> ready;
    for (int v = BASE; v < BASE + g.n; ++v)
        if (indegree[v] == 0) ready.push(v);
    while (!ready.empty()) {
        int u = ready.front();
        ready.pop();
        order.push_back(u);
        trace("pop", u, "Emit " + to_string(u));
        for (const Edge& e : g.adj[u]) {
            int v = e.to;
            --indegree[v];
            trace("inspect", u, "Vertex " + to_string(v) + " has " + to_string(indegree[v]) + " prerequisites left", e.id);
            if (indegree[v] == 0) {
                ready.push(v);
                trace("discover", v, "Enqueue " + to_string(v), e.id);
            }
        }
    }
    printValues("Order", order);
    cout << "Status: " << (order.size() == g.n ? "Complete" : "Cycle") << '\n';
}
