from collections import deque


def solve(vertices, adj, edges, source, target):
    parent = [None] * len(adj)
    distance = [INF] * len(adj)
    distance[source] = 0
    frontier = deque([(0, source)])
    while frontier:
        cost, u = frontier.popleft()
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
            if weight == 0:
                frontier.appendleft((candidate, v))
            else:
                frontier.append((candidate, v))
            trace("relax", v, f"Improve {v} to {candidate}", edge_id)
    report(vertices, parent, distance, target, "Cost")
