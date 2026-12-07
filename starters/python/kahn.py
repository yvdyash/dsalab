from collections import deque


def solve(vertices, adj, edges, source, target):
    indegree = [0] * len(adj)
    for u, v, weight, edge_id in edges:
        indegree[v] += 1
    ready = deque(v for v in vertices if indegree[v] == 0)
    order = []
    while ready:
        u = ready.popleft()
        order.append(u)
        trace("pop", u, f"Emit {u}")
        for v, _, edge_id in adj[u]:
            indegree[v] -= 1
            trace("inspect", u, f"Vertex {v} has {indegree[v]} prerequisites left", edge_id)
            if indegree[v] == 0:
                ready.append(v)
                trace("discover", v, f"Enqueue {v}", edge_id)
    print("Order:", *order)
    print("Status:", "Complete" if len(order) == len(vertices) else "Cycle")
