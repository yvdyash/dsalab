void solve(const Graph& g, int source, int target) {
    const long long inf = 1LL << 60;
    const int end = BASE + g.n;
    vector<vector<long long>> d(end, vector<long long>(end, inf));
    for (int u = BASE; u < end; ++u) {
        d[u][u] = 0;
        for (const Edge& e : g.adj[u]) d[u][e.to] = min(d[u][e.to], static_cast<long long>(e.weight));
    }
    for (int k = BASE; k < end; ++k) {
        for (int u = BASE; u < end; ++u)
            for (int v = BASE; v < end; ++v)
                d[u][v] = min(d[u][v], d[u][k] + d[k][v]);
        trace("pivot", k, "Allowed intermediate vertex " + to_string(k));
    }
    for (int u = BASE; u < end; ++u) {
        cout << "From " << u << ':';
        for (int v = BASE; v < end; ++v)
            cout << ' ' << (d[u][v] == inf ? "INF" : to_string(d[u][v]));
        cout << '\n';
    }
}
