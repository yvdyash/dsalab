void report(const Graph& g, const vector<int>& parent, const vector<int>& distance,
            int target, string unit) {
    if (target == -1) {
        if (unit.empty()) return;
        cout << "Distances:";
        for (int v = BASE; v < BASE + g.n; ++v)
            cout << ' ' << (distance[v] == INF ? "INF" : to_string(distance[v]));
        cout << '\n';
        return;
    }
    if (distance[target] == INF) {
        cout << "Path: Unreachable\n";
        return;
    }
    vector<int> path;
    for (int v = target; v != -1; v = parent[v]) path.push_back(v);
    reverse(path.begin(), path.end());
    printValues("Path", path);
    cout << (unit.empty() ? "Hops" : unit) << ": " << distance[target] << '\n';
}
