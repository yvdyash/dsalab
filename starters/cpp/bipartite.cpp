void assignTeam(vector<int>& team, queue<int>& pending, int v, int color, int edge = -1) {
    team[v] = color;
    pending.push(v);
    trace("discover", v, "Assign vertex " + to_string(v) + " to team " + to_string(color), edge);
}

void solve(const Graph& g, int source, int target) {
    vector<int> team(g.adj.size());
    for (int root = BASE; root < BASE + g.n; ++root) {
        if (team[root]) continue;
        queue<int> pending;
        assignTeam(team, pending, root, 1);
        while (!pending.empty()) {
            int u = pending.front();
            pending.pop();
            trace("pop", u, "Check the neighbors of " + to_string(u));
            for (const Edge& e : g.adj[u]) {
                int v = e.to;
                trace("inspect", u, "Vertices " + to_string(u) + " and " + to_string(v) + " need opposite teams", e.id);
                if (team[u] == team[v]) {
                    cout << "IMPOSSIBLE\n";
                    return;
                }
                if (!team[v]) assignTeam(team, pending, v, 3 - team[u], e.id);
            }
        }
    }
    printValues("Teams", vector<int>(team.begin() + BASE, team.end()));
}
