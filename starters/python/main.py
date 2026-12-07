import json
import sys

DIRECTED = {{DIRECTED}}
WEIGHTED = {{WEIGHTED}}
BASE = {{BASE}}
INF = float("inf")


{{SOLUTION}}


# Playground helpers
def trace(kind, node, message, edge=None):
    event = dict(kind=kind, node=node, message=message)
    if edge is not None:
        event["edge"] = edge
    print("@trace " + json.dumps(event))


{{REPORT}}


def main():
    values = iter(map(int, sys.stdin.read().split()))
    n, m = next(values), next(values)
    vertices = range(BASE, BASE + n)
    adj = [[] for _ in range(BASE + n)]
    edges = []
    for edge_id in range(m):
        u, v = next(values), next(values)
        weight = next(values) if WEIGHTED else 1
        edges.append((u, v, weight, edge_id))
        adj[u].append((v, weight, edge_id))
        if not DIRECTED and u != v:
            adj[v].append((u, weight, edge_id))
    source = next(values, BASE)
    target = next(values, None)
    solve(vertices, adj, edges, source, target)


main()
