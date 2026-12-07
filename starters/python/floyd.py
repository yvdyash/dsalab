def solve(vertices, adj, edges, source, target):
    d = [[INF] * len(adj) for _ in adj]
    for u in vertices:
        d[u][u] = 0
        for v, w, _ in adj[u]:
            d[u][v] = min(d[u][v], w)
    for k in vertices:
        for u in vertices:
            for v in vertices:
                d[u][v] = min(d[u][v], d[u][k] + d[k][v])
        trace("pivot", k, f"Allowed intermediate vertex {k}")
    for u in vertices:
        print("From", str(u) + ":", *(d[u][v] if d[u][v] != INF else "INF" for v in vertices))
