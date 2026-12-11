n = int(input())
if not 0 <= n <= 92:
    raise ValueError("n must be 0–92")

value = [0] * (n + 1)
if n >= 1:
    value[1] = 1
for i in range(2, n + 1):
    value[i] = value[i - 1] + value[i - 2]
print(value[n])
