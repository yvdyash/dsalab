def solve(vertices, adj, edges, source, target):
    parent = list(range(len(adj)))
    size = [1] * len(adj)

    def find(v):
        while parent[v] != v:
            parent[v] = parent[parent[v]]
            v = parent[v]
        return v

    total, groups = 0, len(vertices)
    for u, v, weight, edge_id in sorted(edges, key=lambda e: (e[2], e[3])):
        trace("inspect", u, f"Consider {u} to {v} at weight {weight}", edge_id)
        a, b = find(u), find(v)
        if a == b:
            trace("skip", v, "Both vertices already belong to one group", edge_id)
            continue
        if size[a] < size[b]:
            a, b = b, a
        parent[b] = a
        size[a] += size[b]
        groups -= 1
        total += weight
        print("Edge:", u, v, weight)
        trace("accept", v, f"Merge groups; total cost {total}", edge_id)
    print("Total:", total)
    print("Components:", groups)
