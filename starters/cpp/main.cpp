#include <bits/stdc++.h>
using namespace std;

constexpr bool DIRECTED = {{DIRECTED}};
constexpr bool WEIGHTED = {{WEIGHTED}};
constexpr int BASE = {{BASE}};
constexpr int INF = INT_MAX;

struct Edge { int from, to, weight, id; };
struct Graph {
    int n;
    vector<vector<Edge>> adj;
    vector<Edge> edges;
};

void trace(string kind, int node, string message, int edge = -1);
void printValues(string label, const vector<int>& values);
void report(const Graph& g, const vector<int>& parent, const vector<int>& distance,
            int target, string unit);

{{SOLUTION}}

// Playground helpers
void trace(string kind, int node, string message, int edge) {
    cout << "@trace {\"kind\":\"" << kind << "\",\"node\":" << node;
    if (edge >= 0) cout << ",\"edge\":" << edge;
    cout << ",\"message\":\"";
    for (char c : message) {
        if (c == '"' || c == '\\') cout << '\\';
        if (c == '\n') cout << "\\n";
        else cout << c;
    }
    cout << "\"}" << endl;
}

void printValues(string label, const vector<int>& values) {
    cout << label << ':';
    for (int value : values) cout << ' ' << value;
    cout << '\n';
}

{{REPORT}}

int main() {
    ios::sync_with_stdio(false);
    cin.tie(nullptr);
    int n, m;
    if (!(cin >> n >> m)) return 1;
    Graph g{n, vector<vector<Edge>>(n + BASE), {}};
    for (int id = 0; id < m; ++id) {
        int from, to, weight = 1;
        cin >> from >> to;
        if (WEIGHTED) cin >> weight;
        g.edges.push_back({from, to, weight, id});
        g.adj[from].push_back({from, to, weight, id});
        if (!DIRECTED && from != to)
            g.adj[to].push_back({to, from, weight, id});
    }
    int source = BASE, target = -1;
    if (cin >> source) cin >> target;
    solve(g, source, target);
}
