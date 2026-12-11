n = int(input())
if not 0 <= n <= 45:
    raise ValueError("n must be 0–45")

ways = [1] * (n + 1)
for stair in range(2, n + 1):
    ways[stair] = ways[stair - 1] + ways[stair - 2]
print(ways[n])
