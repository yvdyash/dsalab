void solve(const Graph& g, int source, int target) {
    vector<int> parent(g.adj.size(), -1), distance(g.adj.size(), INF);
    vector<int> order{source};
    queue<int> pending;
    pending.push(source);
    distance[source] = 0;
    trace("discover", source, "Enqueue " + to_string(source));
    while (!pending.empty()) {
        int u = pending.front();
        pending.pop();
        trace("pop", u, "Dequeue " + to_string(u));
        if (u == target) break;
        for (const Edge& e : g.adj[u]) {
            int v = e.to;
            trace("inspect", u, "Inspect " + to_string(u) + " to " + to_string(v), e.id);
            if (distance[v] != INF) {
                trace("skip", v, "Already discovered " + to_string(v), e.id);
                continue;
            }
            parent[v] = u;
            distance[v] = distance[u] + 1;
            order.push_back(v);
            pending.push(v);
            trace("discover", v, "Enqueue " + to_string(v) + " at distance " + to_string(distance[v]), e.id);
        }
    }
    printValues("Order", order);
    report(g, parent, distance, target, "Hops");
}
