void solve(const Graph& g, int source, int target) {
    vector<int> parent(g.adj.size(), -1), distance(g.adj.size(), INF);
    using Entry = pair<int, int>; // cost, vertex
    priority_queue<Entry, vector<Entry>, greater<Entry>> frontier;
    distance[source] = 0;
    frontier.emplace(0, source);
    while (!frontier.empty()) {
        auto [cost, u] = frontier.top();
        frontier.pop();
        if (cost != distance[u]) {
            trace("skip", u, "Discard stale cost " + to_string(cost));
            continue;
        }
        trace("pop", u, "Finalize " + to_string(u) + " at cost " + to_string(cost));
        if (u == target) break;
        for (const Edge& e : g.adj[u]) {
            int v = e.to, candidate = cost + e.weight;
            trace("inspect", u, "Try " + to_string(u) + " to " + to_string(v) + " at cost " + to_string(candidate), e.id);
            if (candidate >= distance[v]) {
                trace("skip", v, "No improvement for " + to_string(v), e.id);
                continue;
            }
            distance[v] = candidate;
            parent[v] = u;
            frontier.emplace(candidate, v);
            trace("relax", v, "Improve " + to_string(v) + " to " + to_string(candidate), e.id);
        }
    }
    report(g, parent, distance, target, "Cost");
}
