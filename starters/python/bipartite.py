from collections import deque


def solve(vertices, adj, edges, source, target):
    team = [0] * len(adj)
    for root in vertices:
        if team[root]:
            continue
        queue = deque()

        def assign(v, color, edge=None):
            team[v] = color
            queue.append(v)
            trace("discover", v, f"Assign vertex {v} to team {color}", edge)

        assign(root, 1)
        while queue:
            u = queue.popleft()
            trace("pop", u, f"Check the neighbors of {u}")
            for v, _, edge in adj[u]:
                trace("inspect", u, f"Vertices {u} and {v} need opposite teams", edge)
                if team[u] == team[v]:
                    print("IMPOSSIBLE")
                    return
                if not team[v]:
                    assign(v, 3 - team[u], edge)
    print("Teams:", *(team[v] for v in vertices))
