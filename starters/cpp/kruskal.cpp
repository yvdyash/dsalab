void solve(const Graph& g, int source, int target) {
    vector<int> parent(g.adj.size()), size(g.adj.size(), 1);
    iota(parent.begin(), parent.end(), 0);
    auto find = [&](int v) {
        while (parent[v] != v) {
            parent[v] = parent[parent[v]];
            v = parent[v];
        }
        return v;
    };
    vector<Edge> sorted = g.edges;
    sort(sorted.begin(), sorted.end(), [](const Edge& a, const Edge& b) {
        return tie(a.weight, a.id) < tie(b.weight, b.id);
    });
    int total = 0, groups = g.n;
    for (const Edge& e : sorted) {
        trace("inspect", e.from, "Consider " + to_string(e.from) + " to " + to_string(e.to) + " at weight " + to_string(e.weight), e.id);
        int a = find(e.from), b = find(e.to);
        if (a == b) {
            trace("skip", e.to, "Both vertices already belong to one group", e.id);
            continue;
        }
        if (size[a] < size[b]) swap(a, b);
        parent[b] = a;
        size[a] += size[b];
        --groups;
        total += e.weight;
        printValues("Edge", {e.from, e.to, e.weight});
        trace("accept", e.to, "Merge groups; total cost " + to_string(total), e.id);
    }
    cout << "Total: " << total << "\nComponents: " << groups << '\n';
}
