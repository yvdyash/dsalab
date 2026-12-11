#include <iostream>
#include <vector>

int main() {
    int n;
    if (!(std::cin >> n) || n < 0 || n > 45) return 1;
    std::vector<long long> ways(n + 1, 1);
    for (int stair = 2; stair <= n; ++stair)
        ways[stair] = ways[stair - 1] + ways[stair - 2];
    std::cout << ways[n] << '\n';
}
