n = int(input())
height = list(map(int, input().split()))
if not 2 <= n <= 100_000 or len(height) != n:
    raise ValueError("Enter n followed by exactly n heights.")

cost = [0] * n
for i in range(1, n):
    cost[i] = cost[i - 1] + abs(height[i] - height[i - 1])
    if i >= 2:
        two = cost[i - 2] + abs(height[i] - height[i - 2])
        cost[i] = min(cost[i], two)
print(cost[-1])
