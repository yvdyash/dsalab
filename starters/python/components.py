from collections import deque


def solve(vertices, adj, edges, source, target):
    seen = set()
    count = 0
    for root in vertices:
        if root in seen:
            continue
        count += 1
        group = []
        queue = deque([root])
        seen.add(root)
        trace("enter", root, f"Start component {count}")
        while queue:
            u = queue.popleft()
            group.append(u)
            trace("pop", u, f"Visit {u} in component {count}")
            for v, _, edge_id in adj[u]:
                trace("inspect", u, f"Inspect {u} to {v}", edge_id)
                if v not in seen:
                    seen.add(v)
                    queue.append(v)
                    trace("discover", v, f"Enqueue {v}", edge_id)
        print(f"Component {count}:", *group)
    print("Components:", count)
