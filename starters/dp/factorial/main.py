n = int(input())
if not 0 <= n <= 20:
    raise ValueError("n must be 0–20")

answer = 1
for i in range(1, n + 1):
    answer *= i
print(answer)
