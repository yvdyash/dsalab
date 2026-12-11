#include <iostream>
int main() {
    int n;
    if (!(std::cin >> n) || n < 0 || n > 20) return 1;
    long long answer = 1;
    for (int i = 1; i <= n; ++i) answer *= i;
    std::cout << answer << '\n';
}
