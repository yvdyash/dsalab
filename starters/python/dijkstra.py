from heapq import heappop, heappush


def solve(vertices, adj, edges, source, target):
    parent = [None] * len(adj)
    distance = [INF] * len(adj)
    distance[source] = 0
    heap = [(0, source)]
    while heap:
        cost, u = heappop(heap)
        if cost != distance[u]:
            trace("skip", u, f"Discard stale cost {cost}")
            continue
        trace("pop", u, f"Finalize {u} at cost {cost}")
        if u == target:
            break
        for v, weight, edge_id in adj[u]:
            candidate = cost + weight
            trace("inspect", u, f"Try {u} to {v} at cost {candidate}", edge_id)
            if candidate >= distance[v]:
                trace("skip", v, f"No improvement for {v}", edge_id)
                continue
            distance[v] = candidate
            parent[v] = u
            heappush(heap, (candidate, v))
            trace("relax", v, f"Improve {v} to {candidate}", edge_id)
    report(vertices, parent, distance, target, "Cost")
