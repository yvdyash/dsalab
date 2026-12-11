#include <algorithm>
#include <cstdlib>
#include <iostream>
#include <vector>

int main() {
    int n;
    if (!(std::cin >> n) || n < 2 || n > 100000) return 1;
    std::vector<long long> height(n), cost(n);
    for (auto& h : height) std::cin >> h;
    for (int i = 1; i < n; ++i) {
        cost[i] = cost[i - 1] + std::abs(height[i] - height[i - 1]);
        if (i >= 2) {
            auto two = cost[i - 2] + std::abs(height[i] - height[i - 2]);
            cost[i] = std::min(cost[i], two);
        }
    }
    std::cout << cost[n - 1] << '\n';
}
