void solve(const Graph& g, int source, int target) {
    vector<bool> seen(g.adj.size());
    int count = 0;
    for (int root = BASE; root < BASE + g.n; ++root) {
        if (seen[root]) continue;
        ++count;
        queue<int> pending;
        vector<int> group;
        pending.push(root);
        seen[root] = true;
        trace("enter", root, "Start component " + to_string(count));
        while (!pending.empty()) {
            int u = pending.front();
            pending.pop();
            group.push_back(u);
            trace("pop", u, "Visit " + to_string(u) + " in component " + to_string(count));
            for (const Edge& e : g.adj[u]) {
                trace("inspect", u, "Inspect " + to_string(u) + " to " + to_string(e.to), e.id);
                if (seen[e.to]) continue;
                seen[e.to] = true;
                pending.push(e.to);
                trace("discover", e.to, "Enqueue " + to_string(e.to), e.id);
            }
        }
        printValues("Component " + to_string(count), group);
    }
    cout << "Components: " << count << '\n';
}
