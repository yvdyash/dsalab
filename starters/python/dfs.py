def solve(vertices, adj, edges, source, target):
    parent = [None] * len(adj)
    depth = [INF] * len(adj)
    depth[source] = 0
    order = [source]
    # Each frame remembers the next neighbor, exactly like a recursive call.
    stack = [(source, iter(adj[source]))]
    trace("enter", source, f"Enter {source}")
    while stack:
        u, neighbors = stack[-1]
        if u == target:
            break
        neighbor = next(neighbors, None)
        if neighbor is None:
            stack.pop()
            trace("finish", u, f"Backtrack from {u}")
            continue
        v, _, edge_id = neighbor
        trace("inspect", u, f"Inspect {u} to {v}", edge_id)
        if depth[v] != INF:
            trace("skip", v, f"Already visited {v}", edge_id)
            continue
        parent[v] = u
        depth[v] = depth[u] + 1
        order.append(v)
        stack.append((v, iter(adj[v])))
        trace("enter", v, f"Enter {v}", edge_id)
    print("Order:", *order)
    report(vertices, parent, depth, target, None)
