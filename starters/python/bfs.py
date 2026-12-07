from collections import deque


def solve(vertices, adj, edges, source, target):
    parent = [None] * len(adj)
    distance = [INF] * len(adj)
    distance[source] = 0
    queue = deque([source])
    order = [source]
    trace("discover", source, f"Enqueue {source}")
    while queue:
        u = queue.popleft()
        trace("pop", u, f"Dequeue {u}")
        if u == target:
            break
        for v, _, edge_id in adj[u]:
            trace("inspect", u, f"Inspect {u} to {v}", edge_id)
            if distance[v] != INF:
                trace("skip", v, f"Already discovered {v}", edge_id)
                continue
            parent[v] = u
            distance[v] = distance[u] + 1
            order.append(v)
            queue.append(v)
            trace("discover", v, f"Enqueue {v} at distance {distance[v]}", edge_id)
    print("Order:", *order)
    report(vertices, parent, distance, target, "Hops")
