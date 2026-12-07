def report(vertices, parent, distance, target, unit):
    if target is None:
        if unit:
            print("Distances:", *("INF" if distance[v] == INF else distance[v] for v in vertices))
        return
    if distance[target] == INF:
        print("Path: Unreachable")
        return
    path = []
    v = target
    while v is not None:
        path.append(v)
        v = parent[v]
    print("Path:", *reversed(path))
    print((unit or "Hops") + ":", distance[target])
